"use client";

import {
  ClipboardEvent,
  FormEvent,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";
import {
  getAdditionalUserInfo,
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithCredential,
  signOut,
  updateProfile,
  verifyBeforeUpdateEmail
} from "firebase/auth";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Loader2,
  Lock,
  MessageSquareText,
  PencilLine,
  RotateCw,
  ShieldCheck,
  Smartphone,
  UserRound,
  X
} from "lucide-react";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { siteContent } from "@/data/site";

export type AuthMode = "signin" | "signup";

export type VerifiedProfile = {
  uid: string;
  name: string;
  email: string;
  emailVerified: boolean;
  phone: string;
};

type Step = "phone" | "code" | "profile" | "done";

/* ---------- Settings ---------- */

const CODE_LENGTH = 6;
/** Seconds before the customer may ask for a new code. */
const RESEND_SECONDS = 59;
/** Codes one number may request inside SEND_WINDOW_MS (first send + 3 resends). */
const MAX_SENDS = 4;
const SEND_WINDOW_MS = 15 * 60 * 1000;
/** Wrong codes allowed before the customer must request a new one. */
const MAX_VERIFY_ATTEMPTS = 5;
/** How long a sent code is reused if the dialog is closed and reopened. */
const PENDING_CODE_TTL_MS = 5 * 60 * 1000;

const sendLogKey = "teekay-otp-sends";
const pendingCodeKey = "teekay-otp-pending";
const lastPhoneKey = "teekay-last-phone";

const supportDigits = siteContent.brand.phone.replace(/\D/g, "");
const whatsappHelpUrl = `https://wa.me/${supportDigits}?text=${encodeURIComponent(
  "Hello Teekay, I am not receiving the verification code on the website."
)}`;

type Country = {
  iso: string;
  name: string;
  dial: string;
  /** Example national number; its spacing is reused to format what the customer types. */
  sample: string;
  /** Allowed national number lengths, without the leading 0. */
  lengths: number[];
};

const countries: Country[] = [
  { iso: "KE", name: "Kenya", dial: "254", sample: "712 345 678", lengths: [9] },
  { iso: "UG", name: "Uganda", dial: "256", sample: "712 345 678", lengths: [9] },
  { iso: "TZ", name: "Tanzania", dial: "255", sample: "712 345 678", lengths: [9] },
  { iso: "RW", name: "Rwanda", dial: "250", sample: "788 123 456", lengths: [9] },
  { iso: "ET", name: "Ethiopia", dial: "251", sample: "911 234 567", lengths: [9] },
  { iso: "CN", name: "China", dial: "86", sample: "131 2345 6789", lengths: [11] },
  { iso: "AE", name: "United Arab Emirates", dial: "971", sample: "50 123 4567", lengths: [9] },
  { iso: "GB", name: "United Kingdom", dial: "44", sample: "7400 123456", lengths: [10] },
  { iso: "US", name: "United States / Canada", dial: "1", sample: "201 555 0123", lengths: [10] }
];

const defaultCountry = countries[0];

/* ---------- Helpers ---------- */

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function formatNational(digits: string, sample: string) {
  let output = "";
  let index = 0;

  for (const char of sample) {
    if (index >= digits.length) break;
    if (char === " ") {
      output += " ";
    } else {
      output += digits[index];
      index += 1;
    }
  }

  return output + digits.slice(index);
}

/** Cleans what the customer typed or pasted into a national number, switching country if they typed a +code. */
function parsePhoneInput(raw: string, current: Country): { country: Country; national: string } {
  const trimmed = raw.trim();
  let digits = digitsOnly(trimmed);

  if (trimmed.startsWith("+") || trimmed.startsWith("00")) {
    if (trimmed.startsWith("00")) digits = digits.slice(2);
    const match = [...countries]
      .sort((a, b) => b.dial.length - a.dial.length)
      .find((country) => digits.startsWith(country.dial));

    if (match) {
      return { country: match, national: digits.slice(match.dial.length).replace(/^0+/, "") };
    }
  }

  if (digits.startsWith(current.dial) && digits.length > Math.max(...current.lengths)) {
    digits = digits.slice(current.dial.length);
  }

  return { country: current, national: digits.replace(/^0+/, "") };
}

function toE164(country: Country, national: string) {
  return `+${country.dial}${national}`;
}

function prettyPhone(country: Country, national: string) {
  return `+${country.dial} ${formatNational(national, country.sample)}`;
}

function formatClock(seconds: number) {
  const safe = Math.max(0, seconds);
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

function readJson<T>(storage: Storage | undefined, key: string): T | null {
  try {
    const raw = storage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(storage: Storage | undefined, key: string, value: unknown) {
  try {
    if (value === null) storage?.removeItem(key);
    else storage?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private mode. The flow still works without it.
  }
}

function getRecentSends(phone: string) {
  const log = readJson<Record<string, number[]>>(globalThis.localStorage, sendLogKey) ?? {};
  const cutoff = Date.now() - SEND_WINDOW_MS;
  return (log[phone] ?? []).filter((time) => time > cutoff);
}

function recordSend(phone: string) {
  const log = readJson<Record<string, number[]>>(globalThis.localStorage, sendLogKey) ?? {};
  log[phone] = [...getRecentSends(phone), Date.now()];
  writeJson(globalThis.localStorage, sendLogKey, log);
}

type PendingCode = { phone: string; verificationId: string; sentAt: number };

export function getAuthErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
    const messages: Record<string, string> = {
      "auth/api-key-not-valid": "Firebase API key is not valid. Check NEXT_PUBLIC_FIREBASE_API_KEY.",
      "auth/app-not-authorized": "This website domain is not authorized in Firebase Authentication.",
      "auth/billing-not-enabled": "Phone sign-in needs Firebase billing enabled, or use a Firebase test phone number.",
      "auth/captcha-check-failed": "Security check failed. Refresh the page and try again.",
      "auth/code-expired": "This code has expired. Request a new code below.",
      "auth/configuration-not-found": "Firebase Authentication is not enabled for this project.",
      "auth/invalid-app-credential": "Security check failed. Refresh the page and try again.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/invalid-phone-number": "That phone number doesn't look right. Check the country and number.",
      "auth/invalid-verification-code": "That code is incorrect. Check the SMS and try again.",
      "auth/invalid-verification-id": "This code is no longer valid. Request a new code below.",
      "auth/missing-phone-number": "Enter your phone number.",
      "auth/missing-verification-code": "Enter the 6-digit code from the SMS.",
      "auth/network-request-failed": "No connection. Check your internet and try again.",
      "auth/operation-not-allowed": "Phone sign-in is not enabled in Firebase. Enable Phone under Authentication > Sign-in method.",
      "auth/quota-exceeded": "We've hit today's SMS limit. Please try again later or chat with us on WhatsApp.",
      "auth/requires-recent-login": "Please sign in again before updating this account.",
      "auth/requests-from-referer-are-blocked": "This website domain is blocked by the Firebase API key settings.",
      "auth/too-many-requests": "Too many attempts from this device. Please wait a few minutes and try again.",
      "auth/user-disabled": "This account has been disabled. Contact Teekay support."
    };

    return messages[error.code] ?? `Something went wrong (${error.code}). Please try again.`;
  }

  return "Something went wrong. Please try again.";
}

function errorCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
}

/* ---------- Dialog ---------- */

type PhoneAuthDialogProps = {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onProfileSaved: (profile: VerifiedProfile) => void;
};

export function PhoneAuthDialog({ mode, onModeChange, onClose, onProfileSaved }: PhoneAuthDialogProps) {
  const [step, setStep] = useState<Step>("phone");
  const [country, setCountry] = useState<Country>(defaultCountry);
  const [national, setNational] = useState("");
  const [verificationId, setVerificationId] = useState("");
  const [digits, setDigits] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [sendsUsed, setSendsUsed] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [shake, setShake] = useState(0);
  const [isNewUser, setIsNewUser] = useState(mode === "signup");
  const [welcomeName, setWelcomeName] = useState("");

  const recaptchaHostRef = useRef<HTMLDivElement>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const verifyingRef = useRef(false);

  const phone = toE164(country, national);
  const phoneIsValid = country.lengths.includes(national.length);
  const secondsLeft = Math.ceil((resendAt - now) / 1000);
  const canResend = step === "code" && secondsLeft <= 0;
  const resendsLeft = Math.max(0, MAX_SENDS - sendsUsed);
  const code = digits.join("");

  /* Prefill the last number used on this device. */
  useEffect(() => {
    const saved = readJson<{ iso: string; national: string }>(globalThis.localStorage, lastPhoneKey);
    if (saved) {
      const savedCountry = countries.find((item) => item.iso === saved.iso);
      if (savedCountry) setCountry(savedCountry);
      setNational(saved.national ?? "");
    }
    window.setTimeout(() => phoneInputRef.current?.focus(), 50);
  }, []);

  /* Lock page scroll while the dialog is open. */
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  /* Countdown tick, only while it matters. */
  useEffect(() => {
    if (step !== "code" || resendAt <= Date.now()) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [step, resendAt]);

  /* Clean up reCAPTCHA when the dialog closes. */
  useEffect(
    () => () => {
      verifierRef.current?.clear();
      verifierRef.current = null;
    },
    []
  );

  const handleClose = useCallback(async () => {
    if (step === "profile" && auth?.currentUser && !auth.currentUser.displayName) {
      await signOut(auth);
    }
    onClose();
  }, [onClose, step]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && step !== "done") void handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleClose, step]);

  const focusCodeBox = (index: number) => {
    window.setTimeout(() => codeRefs.current[Math.max(0, Math.min(CODE_LENGTH - 1, index))]?.focus(), 30);
  };

  /** A fresh invisible reCAPTCHA for every send, so resends never hit "already rendered". */
  const freshVerifier = () => {
    if (!auth || !recaptchaHostRef.current) throw new Error("reCAPTCHA host missing");
    verifierRef.current?.clear();
    recaptchaHostRef.current.innerHTML = "";
    const target = document.createElement("div");
    recaptchaHostRef.current.appendChild(target);
    verifierRef.current = new RecaptchaVerifier(auth, target, { size: "invisible" });
    return verifierRef.current;
  };

  const goToCodeStep = (nextVerificationId: string, sentAt: number) => {
    setVerificationId(nextVerificationId);
    setDigits(Array(CODE_LENGTH).fill(""));
    setWrongAttempts(0);
    setResendAt(sentAt + RESEND_SECONDS * 1000);
    setNow(Date.now());
    setStep("code");
    focusCodeBox(0);
  };

  const sendCode = async (isResend: boolean) => {
    if (!auth) {
      setError("Sign-in is not set up yet. Add the Firebase settings first.");
      return;
    }
    if (!phoneIsValid) {
      setError(
        `Enter a valid ${country.name} number (${country.lengths.join(" or ")} digits after +${country.dial}).`
      );
      phoneInputRef.current?.focus();
      return;
    }

    const recent = getRecentSends(phone);
    setSendsUsed(recent.length);

    // Reopened the dialog with a code already on its way: reuse it instead of sending another SMS.
    if (!isResend) {
      const pending = readJson<PendingCode>(globalThis.sessionStorage, pendingCodeKey);
      if (pending && pending.phone === phone && Date.now() - pending.sentAt < PENDING_CODE_TTL_MS) {
        setError("");
        setNotice("We already sent a code to this number. Enter it below.");
        goToCodeStep(pending.verificationId, pending.sentAt);
        return;
      }
    }

    if (recent.length >= MAX_SENDS) {
      const waitMinutes = Math.ceil((recent[0] + SEND_WINDOW_MS - Date.now()) / 60000);
      setError(
        `You've requested ${MAX_SENDS} codes for this number. Please wait about ${waitMinutes} min, or chat with us on WhatsApp.`
      );
      return;
    }

    setIsBusy(true);
    setError("");
    setNotice("");

    try {
      const provider = new PhoneAuthProvider(auth);
      const nextVerificationId = await provider.verifyPhoneNumber(phone, freshVerifier());
      const sentAt = Date.now();

      recordSend(phone);
      setSendsUsed(recent.length + 1);
      writeJson(globalThis.sessionStorage, pendingCodeKey, { phone, verificationId: nextVerificationId, sentAt });
      writeJson(globalThis.localStorage, lastPhoneKey, { iso: country.iso, national });

      if (isResend) setNotice(`New code sent to ${prettyPhone(country, national)}.`);
      goToCodeStep(nextVerificationId, sentAt);
    } catch (sendError) {
      setError(getAuthErrorMessage(sendError));
    } finally {
      setIsBusy(false);
    }
  };

  const verifyCode = async (value: string) => {
    if (!auth || verifyingRef.current) return;
    if (value.length !== CODE_LENGTH) {
      setError("Enter all 6 digits from the SMS.");
      return;
    }
    if (!verificationId) {
      setError("This code is no longer valid. Request a new code below.");
      return;
    }

    verifyingRef.current = true;
    setIsBusy(true);
    setError("");
    setNotice("");

    try {
      const credential = PhoneAuthProvider.credential(verificationId, value);
      const result = await signInWithCredential(auth, credential);
      const info = getAdditionalUserInfo(result);

      writeJson(globalThis.sessionStorage, pendingCodeKey, null);
      setIsNewUser(Boolean(info?.isNewUser));

      if (!result.user.displayName) {
        setStep("profile");
        window.setTimeout(() => nameInputRef.current?.focus(), 50);
        return;
      }

      setWelcomeName(result.user.displayName.split(" ")[0]);
      finish();
    } catch (verifyError) {
      const codeName = errorCode(verifyError);
      const attempts = wrongAttempts + 1;
      setWrongAttempts(attempts);
      setDigits(Array(CODE_LENGTH).fill(""));
      setShake((count) => count + 1);
      focusCodeBox(0);

      if (codeName === "auth/code-expired" || codeName === "auth/invalid-verification-id") {
        setVerificationId("");
        setResendAt(0);
        writeJson(globalThis.sessionStorage, pendingCodeKey, null);
      }

      if (codeName === "auth/invalid-verification-code" && attempts >= MAX_VERIFY_ATTEMPTS) {
        setVerificationId("");
        setResendAt(0);
        writeJson(globalThis.sessionStorage, pendingCodeKey, null);
        setError("Too many wrong codes. For your security, request a new code.");
      } else if (codeName === "auth/invalid-verification-code") {
        const left = MAX_VERIFY_ATTEMPTS - attempts;
        setError(`That code is incorrect. ${left} ${left === 1 ? "try" : "tries"} left.`);
      } else {
        setError(getAuthErrorMessage(verifyError));
      }
    } finally {
      verifyingRef.current = false;
      setIsBusy(false);
    }
  };

  const finish = () => {
    setStep("done");
    window.setTimeout(onClose, 1400);
  };

  const saveProfile = async (name: string, email: string) => {
    const currentUser = auth?.currentUser;
    if (!currentUser) {
      setError("Your session ended. Please sign in again.");
      setStep("phone");
      return;
    }
    if (name.trim().length < 2) {
      setError("Enter your full name so we can label your orders.");
      nameInputRef.current?.focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That email address doesn't look right. You can also leave it empty.");
      return;
    }

    setIsBusy(true);
    setError("");

    try {
      await updateProfile(currentUser, { displayName: name.trim() });
      if (email) {
        await verifyBeforeUpdateEmail(currentUser, email).catch(() => undefined);
      }
      onProfileSaved({
        uid: currentUser.uid,
        name: name.trim(),
        email: currentUser.email ?? "",
        emailVerified: currentUser.emailVerified,
        phone: currentUser.phoneNumber ?? ""
      });
      setWelcomeName(name.trim().split(" ")[0]);
      finish();
    } catch (profileError) {
      setError(getAuthErrorMessage(profileError));
    } finally {
      setIsBusy(false);
    }
  };

  /* ---------- Code box handlers ---------- */

  const fillDigits = (startIndex: number, incoming: string) => {
    const clean = digitsOnly(incoming).slice(0, CODE_LENGTH);
    if (!clean) return;

    const next = [...digits];
    // A full code (autofill or paste) always fills from the first box.
    const from = clean.length >= CODE_LENGTH ? 0 : startIndex;
    for (let i = 0; i < clean.length && from + i < CODE_LENGTH; i += 1) {
      next[from + i] = clean[i];
    }
    setDigits(next);
    setError("");

    const joined = next.join("");
    if (joined.length === CODE_LENGTH && !next.includes("")) {
      codeRefs.current[CODE_LENGTH - 1]?.blur();
      void verifyCode(joined);
    } else {
      focusCodeBox(Math.min(from + clean.length, CODE_LENGTH - 1));
    }
  };

  const onCodeKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        next[index - 1] = "";
        setDigits(next);
        focusCodeBox(index - 1);
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusCodeBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusCodeBox(index + 1);
    }
  };

  const onCodePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    fillDigits(index, event.clipboardData.getData("text"));
  };

  /* ---------- Form submit ---------- */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;

    if (step === "phone") {
      await sendCode(false);
    } else if (step === "code") {
      await verifyCode(code);
    } else if (step === "profile") {
      const data = new FormData(event.currentTarget);
      await saveProfile(String(data.get("name") ?? ""), String(data.get("email") ?? "").trim());
    }
  };

  const changeNumber = () => {
    writeJson(globalThis.sessionStorage, pendingCodeKey, null);
    setStep("phone");
    setVerificationId("");
    setError("");
    setNotice("");
    window.setTimeout(() => phoneInputRef.current?.select(), 50);
  };

  /* ---------- View ---------- */

  const stepIndex = step === "phone" ? 0 : step === "code" ? 1 : 2;
  const heading =
    step === "phone"
      ? mode === "signin"
        ? "Sign in with your phone"
        : "Create your Teekay account"
      : step === "code"
        ? "Enter verification code"
        : step === "profile"
          ? isNewUser
            ? "Finish your account"
            : "Complete your profile"
          : welcomeName
            ? `Welcome${isNewUser ? "" : " back"}, ${welcomeName}`
            : "You're signed in";
  const subheading =
    step === "phone"
      ? "We'll text you a 6-digit code to confirm it's you. No password needed."
      : step === "code"
        ? "Enter the 6-digit code we sent to"
        : step === "profile"
          ? "Your phone is verified. Tell us who to address your orders to."
          : "Taking you back to where you were...";
  const ringProgress = step === "code" ? Math.max(0, Math.min(1, secondsLeft / RESEND_SECONDS)) : 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-navy-950/75 backdrop-blur-sm sm:items-center sm:px-4 sm:py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      aria-describedby="auth-subtitle"
      onClick={() => step !== "done" && void handleClose()}
    >
      <div
        className="auth-sheet-in relative max-h-[100dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-soft sm:max-w-md sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Brand header */}
        <div className="relative overflow-hidden bg-navy-950 px-5 pb-6 pt-5 text-white sm:px-7">
          <div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-teal-500/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-gold-400/15 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {step === "code" ? (
                <button
                  type="button"
                  onClick={changeNumber}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                  aria-label="Back to phone number"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              ) : null}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-teal-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure sign-in
              </span>
            </div>
            {step !== "done" ? (
              <button
                type="button"
                onClick={() => void handleClose()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-ember-500"
                aria-label="Close sign in dialog"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          {step !== "done" ? (
            <ol className="relative mt-5 flex items-center gap-2" aria-label="Sign-in progress">
              {["Phone", "Verify", "Profile"].map((label, index) => (
                <li key={label} className="flex flex-1 flex-col gap-1.5">
                  <span
                    className={`h-1 rounded-full transition-colors duration-500 ${
                      index <= stepIndex ? "bg-teal-400" : "bg-white/15"
                    }`}
                  />
                  <span
                    className={`text-[11px] font-bold ${index <= stepIndex ? "text-white" : "text-white/45"}`}
                    aria-current={index === stepIndex ? "step" : undefined}
                  >
                    {label}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}

          <h2 id="auth-title" className="relative mt-5 text-2xl font-black leading-tight">
            {heading}
          </h2>
          <p id="auth-subtitle" className="relative mt-1.5 text-sm font-semibold leading-6 text-white/70">
            {subheading}
            {step === "code" ? (
              <>
                {" "}
                <span className="whitespace-nowrap font-black text-white">{prettyPhone(country, national)}</span>
              </>
            ) : null}
          </p>
        </div>

        <form className="grid gap-4 px-5 pb-6 pt-5 sm:px-7" onSubmit={handleSubmit} noValidate>
          {!isFirebaseConfigured ? (
            <Banner tone="error">Sign-in is not configured yet. Add the Firebase project values to the environment.</Banner>
          ) : null}
          {error ? <Banner tone="error">{error}</Banner> : null}
          {notice && !error ? <Banner tone="success">{notice}</Banner> : null}

          {step === "phone" ? (
            <>
              <div className="grid gap-2">
                <label htmlFor="auth-phone" className="text-sm font-black text-navy-950">
                  Mobile number
                </label>
                <div className="flex min-h-14 items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white transition focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10">
                  <div className="relative flex items-center gap-1 border-r border-slate-200 bg-slate-50 pl-3 pr-2 transition hover:bg-slate-100">
                    <span className="text-sm font-black text-navy-950">{country.iso}</span>
                    <ChevronDown className="pointer-events-none h-4 w-4 text-slate-500" />
                    <select
                      aria-label="Country code"
                      value={country.iso}
                      onChange={(event) => {
                        const next = countries.find((item) => item.iso === event.target.value) ?? defaultCountry;
                        setCountry(next);
                        setError("");
                        phoneInputRef.current?.focus();
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
                    >
                      {countries.map((item) => (
                        <option key={item.iso} value={item.iso}>
                          {item.iso} +{item.dial} {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="flex items-center pl-3 text-base font-black text-slate-500">+{country.dial}</span>
                  <input
                    ref={phoneInputRef}
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={formatNational(national, country.sample)}
                    onChange={(event) => {
                      const parsed = parsePhoneInput(event.target.value, country);
                      setCountry(parsed.country);
                      setNational(parsed.national.slice(0, Math.max(...parsed.country.lengths)));
                      setError("");
                    }}
                    className="min-w-0 flex-1 bg-transparent px-2 text-base font-bold tracking-wide text-navy-950 outline-none placeholder:font-semibold placeholder:text-slate-400"
                    placeholder={country.sample}
                    aria-invalid={Boolean(error)}
                  />
                  {phoneIsValid ? (
                    <span className="flex items-center pr-3 text-teal-500" aria-hidden="true">
                      <Check className="h-5 w-5" />
                    </span>
                  ) : null}
                </div>
                <p className="text-xs font-semibold text-slate-500">
                  You can type it with or without the first 0, for example 0712 345 678.
                </p>
              </div>

              <PrimaryButton busy={isBusy} disabled={!phoneIsValid || !isFirebaseConfigured}>
                <MessageSquareText className="h-4 w-4" />
                Send code by SMS
              </PrimaryButton>

              <p className="flex items-start gap-2 text-xs font-semibold leading-5 text-slate-500">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                Your number is only used to secure your account and send order updates. Standard SMS rates may apply.
              </p>
            </>
          ) : null}

          {step === "code" ? (
            <>
              <fieldset className="grid gap-3">
                <legend className="sr-only">6-digit verification code</legend>
                <div key={shake} className={`flex justify-between gap-2 ${shake ? "otp-shake" : ""}`}>
                  {digits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(element) => {
                        codeRefs.current[index] = element;
                      }}
                      value={digit}
                      onChange={(event) => {
                        let raw = event.target.value;
                        // Typing over a filled box without selecting it gives "old+new"; keep the new digit.
                        if (digits[index] && raw.length === 2) {
                          raw = raw.startsWith(digits[index]) ? raw.slice(1) : raw.slice(0, 1);
                        }
                        fillDigits(index, raw);
                      }}
                      onKeyDown={(event) => onCodeKeyDown(index, event)}
                      onPaste={(event) => onCodePaste(index, event)}
                      onFocus={(event) => event.target.select()}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      disabled={isBusy || !verificationId}
                      aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
                      className={`aspect-[4/5] w-full min-w-0 rounded-2xl border-2 bg-slate-50 text-center text-2xl font-black text-navy-950 caret-teal-500 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/15 disabled:opacity-60 sm:text-3xl ${
                        error ? "border-ember-500/60" : digit ? "border-navy-500/40 bg-white" : "border-slate-200"
                      }`}
                    />
                  ))}
                </div>
              </fieldset>

              <PrimaryButton busy={isBusy} disabled={code.length !== CODE_LENGTH || !verificationId}>
                <ShieldCheck className="h-4 w-4" />
                Verify and continue
              </PrimaryButton>

              {/* Resend panel */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                {!canResend ? (
                  <div className="flex items-center gap-3">
                    <CountdownRing progress={ringProgress} label={formatClock(secondsLeft)} />
                    <div className="min-w-0 text-sm leading-5">
                      <p className="font-black text-navy-950">Didn&apos;t get the code?</p>
                      <p className="font-semibold text-slate-500" aria-live="off">
                        You can request a new one in{" "}
                        <span className="font-black tabular-nums text-navy-950">{formatClock(secondsLeft)}</span>
                      </p>
                    </div>
                  </div>
                ) : resendsLeft > 0 ? (
                  <div className="grid gap-3">
                    <div className="text-sm leading-5" role="status">
                      <p className="font-black text-navy-950">Still waiting for the SMS?</p>
                      <p className="font-semibold text-slate-500">
                        SMS can take up to a minute. Check the number above, then request a new code.{" "}
                        <span className="text-slate-400">
                          ({resendsLeft} {resendsLeft === 1 ? "resend" : "resends"} left)
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void sendCode(true)}
                      disabled={isBusy}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-teal-500 bg-white px-4 text-sm font-black text-teal-600 transition hover:bg-teal-500 hover:text-white disabled:opacity-60"
                    >
                      <RotateCw className={`h-4 w-4 ${isBusy ? "animate-spin" : ""}`} />
                      Resend code
                    </button>
                  </div>
                ) : (
                  <div className="text-sm leading-5" role="status">
                    <p className="font-black text-navy-950">Resend limit reached</p>
                    <p className="font-semibold text-slate-500">
                      For your security we paused new codes for this number. Try again in about 15 minutes, or chat
                      with us and we&apos;ll help you sign in.
                    </p>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs font-black">
                  <button
                    type="button"
                    onClick={changeNumber}
                    className="inline-flex items-center gap-1.5 text-navy-700 underline decoration-slate-300 decoration-2 underline-offset-4 transition hover:text-teal-600 hover:decoration-teal-500"
                  >
                    <PencilLine className="h-3.5 w-3.5" />
                    Wrong number? Change it
                  </button>
                  <a
                    href={whatsappHelpUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-teal-600 underline decoration-teal-500/40 decoration-2 underline-offset-4 transition hover:text-navy-950"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Get help on WhatsApp
                  </a>
                </div>
              </div>
            </>
          ) : null}

          {step === "profile" ? (
            <>
              <div className="grid gap-2">
                <label htmlFor="auth-name" className="text-sm font-black text-navy-950">
                  Full name
                </label>
                <div className="flex min-h-14 items-center gap-2 rounded-2xl border border-slate-200 px-4 transition focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10">
                  <UserRound className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    ref={nameInputRef}
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    autoCapitalize="words"
                    className="min-w-0 flex-1 bg-transparent text-base font-bold text-navy-950 outline-none placeholder:font-semibold placeholder:text-slate-400"
                    placeholder="e.g. Jane Wanjiku"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <label htmlFor="auth-email" className="flex items-center justify-between text-sm font-black text-navy-950">
                  Email address
                  <span className="text-xs font-bold text-slate-400">Optional</span>
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="min-h-14 rounded-2xl border border-slate-200 px-4 text-base font-bold text-navy-950 outline-none transition placeholder:font-semibold placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                  placeholder="For receipts and shipping updates"
                />
              </div>
              <PrimaryButton busy={isBusy}>
                <Check className="h-4 w-4" />
                {isNewUser ? "Create my account" : "Save and continue"}
              </PrimaryButton>
            </>
          ) : null}

          {step === "done" ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
              <span className="auth-pop inline-flex h-16 w-16 items-center justify-center rounded-full bg-teal-500 text-white shadow-glow">
                <Check className="h-8 w-8" strokeWidth={3} />
              </span>
              <p className="text-sm font-bold text-slate-600">
                {isNewUser ? "Your account is ready." : "Signed in securely."}
              </p>
            </div>
          ) : null}

          <div ref={recaptchaHostRef} aria-hidden="true" />

          {step === "phone" || step === "code" ? (
            <p className="text-center text-[11px] font-semibold leading-4 text-slate-400">
              Protected by reCAPTCHA. Google{" "}
              <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
                Privacy Policy
              </a>{" "}
              and{" "}
              <a className="underline" href="https://policies.google.com/terms" target="_blank" rel="noreferrer">
                Terms
              </a>{" "}
              apply.
            </p>
          ) : null}
        </form>

        {step === "phone" ? (
          <div className="border-t border-slate-100 px-5 py-4 text-center text-sm font-bold text-slate-600 sm:px-7">
            {mode === "signin" ? "New to Teekay?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                onModeChange(mode === "signin" ? "signup" : "signin");
                setError("");
              }}
              className="font-black text-teal-600 underline decoration-teal-500 decoration-2 underline-offset-4"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              Same phone number either way. We&apos;ll recognise you.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- Small pieces ---------- */

function Banner({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-2xl border p-3 text-sm font-bold leading-6 ${
        tone === "error"
          ? "border-ember-500/30 bg-ember-500/10 text-ember-600"
          : "border-teal-500/30 bg-teal-500/10 text-teal-600"
      }`}
    >
      {children}
    </div>
  );
}

function PrimaryButton({
  busy,
  disabled,
  children
}: {
  busy: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={busy || disabled}
      className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-ember-500 px-5 text-base font-black text-white shadow-[0_12px_30px_rgba(255,74,28,0.25)] transition hover:bg-navy-950 hover:shadow-none disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
    >
      {busy ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          Please wait...
        </>
      ) : (
        children
      )}
    </button>
  );
}

function CountdownRing({ progress, label }: { progress: number; label: string }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;

  return (
    <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center" aria-hidden="true">
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="#11a99d"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          style={{ transition: "stroke-dashoffset 0.25s linear" }}
        />
      </svg>
      <span className="text-[11px] font-black tabular-nums text-navy-950">{label}</span>
    </span>
  );
}
