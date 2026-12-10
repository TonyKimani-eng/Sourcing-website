"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  ChatMessage,
  getChatErrorMessage,
  sendVisitorMessage,
  subscribeToPublicChatMessages,
  subscribeToPublicChatSummary
} from "@/lib/chat";
import { isFirebaseConfigured } from "@/lib/firebase";
import { siteContent } from "@/data/site";
import { useAuth } from "@/components/Auth";
import { MessageCircle, Send, X } from "lucide-react";
import { WhatsAppIcon, whatsAppLink } from "@/components/WhatsAppIcon";

const profileStorageKey = "teekay-chat-profile";
const lastSeenStorageKey = "teekay-chat-last-seen";

export function CustomerChat() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [visitorContact, setVisitorContact] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [sendState, setSendState] = useState<"idle" | "sending" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const [hasHistory, setHasHistory] = useState(false);
  const [hasNewReply, setHasNewReply] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    setVisitorName(user.name || "Customer");
    setVisitorContact(user.phone || user.email || "Signed-in customer");
    setHasStarted(true);
  }, [user]);

  useEffect(() => {
    const savedProfile = window.localStorage.getItem(profileStorageKey);
    if (!savedProfile) return;

    try {
      const profile = JSON.parse(savedProfile) as { name?: string; contact?: string };
      setVisitorName(profile.name ?? "");
      setVisitorContact(profile.contact ?? "");
      setHasStarted(Boolean(profile.name && profile.contact));
      setHasHistory(Boolean(profile.name && profile.contact));
    } catch {
      window.localStorage.removeItem(profileStorageKey);
    }
  }, []);

  useEffect(() => {
    const openChat = () => setIsOpen(true);
    window.addEventListener("teekay:open-chat", openChat);
    return () => window.removeEventListener("teekay:open-chat", openChat);
  }, []);

  useEffect(() => {
    if (!isOpen || !hasStarted || !isFirebaseConfigured) return undefined;

    let unsubscribe: (() => void) | undefined;
    let isActive = true;
    void subscribeToPublicChatMessages(
      (nextMessages) => {
        if (isActive) setMessages(nextMessages);
      },
      (error) => {
        console.error("Could not listen to website chat", error);
        setErrorMessage(getChatErrorMessage(error));
        setSendState("error");
      }
    )
      .then((nextUnsubscribe) => {
        if (isActive) unsubscribe = nextUnsubscribe;
        else nextUnsubscribe();
      })
      .catch((error: unknown) => {
        console.error("Could not open website chat", error);
        if (isActive) {
          setErrorMessage(getChatErrorMessage(error));
          setSendState("error");
        }
      });

    return () => {
      isActive = false;
      unsubscribe?.();
    };
  }, [hasStarted, isOpen]);

  // Watch for replies from the team so the chat bubble can show a "new reply" dot.
  useEffect(() => {
    if (!hasHistory || !isFirebaseConfigured) return undefined;

    let unsubscribe: (() => void) | undefined;
    let isActive = true;
    void subscribeToPublicChatSummary((summary) => {
      if (!isActive) return;
      const lastSeen = Number(window.localStorage.getItem(lastSeenStorageKey) ?? 0);
      setHasNewReply(Boolean(summary && summary.lastSender === "admin" && summary.updatedAtMs > lastSeen));
    })
      .then((nextUnsubscribe) => {
        if (isActive) unsubscribe = nextUnsubscribe;
        else nextUnsubscribe();
      })
      .catch(() => undefined);

    return () => {
      isActive = false;
      unsubscribe?.();
    };
  }, [hasHistory]);

  useEffect(() => {
    if (!isOpen) return;
    window.localStorage.setItem(lastSeenStorageKey, String(Date.now()));
    setHasNewReply(false);
  }, [isOpen, messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!message.trim() || !visitorName.trim() || !visitorContact.trim()) return;

    setSendState("sending");
    setErrorMessage("");
    try {
      await sendVisitorMessage({ visitorName, visitorContact, text: message });
      window.localStorage.setItem(
        profileStorageKey,
        JSON.stringify({ name: visitorName.trim(), contact: visitorContact.trim() })
      );
      setHasStarted(true);
      setHasHistory(true);
      setMessage("");
      setSendState("idle");
    } catch (error) {
      console.error("Could not send website chat message", error);
      setErrorMessage(getChatErrorMessage(error));
      setSendState("error");
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen ? (
        <section
          className="menu-in mb-3 flex h-[min(560px,calc(100vh-7rem))] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          aria-label="Customer service chat"
        >
          <header className="flex items-center justify-between bg-navy-950 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-black">{siteContent.chat.title}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Usually replies as soon as possible</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-lg font-black hover:bg-white/20"
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          <div className="flex-1 overflow-y-auto bg-[#f8fbff] p-3">
            {!isFirebaseConfigured ? (
              <p className="rounded-lg bg-ember-500/10 p-3 text-sm font-bold leading-6 text-ember-600">
                Online chat is being configured. Please try again shortly.
              </p>
            ) : null}

            <div className="mb-3 max-w-[86%] rounded-lg rounded-tl-sm bg-white p-3 text-sm font-semibold leading-5 text-navy-950 shadow-sm">
              Hi! Tell us what you need sourced, your shipping question, or your tracking concern.
            </div>

            {messages.map((item) => (
              <div
                key={item.id}
                className={`mb-2 max-w-[86%] rounded-lg p-3 text-sm font-semibold leading-5 ${
                  item.sender === "visitor"
                    ? "ml-auto rounded-tr-sm bg-teal-600 text-white"
                    : "rounded-tl-sm bg-white text-navy-950 shadow-sm"
                }`}
              >
                {item.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <form className="grid gap-2 border-t border-slate-200 bg-white p-3" onSubmit={submitMessage}>
            {!hasStarted ? (
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={visitorName}
                  onChange={(event) => setVisitorName(event.target.value)}
                  required
                  maxLength={80}
                  placeholder="Your name"
                  className="min-h-10 min-w-0 rounded-lg border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-teal-500"
                />
                <input
                  value={visitorContact}
                  onChange={(event) => setVisitorContact(event.target.value)}
                  required
                  maxLength={120}
                  placeholder="Phone or email"
                  className="min-h-10 min-w-0 rounded-lg border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-teal-500"
                />
              </div>
            ) : null}
            <div className="flex gap-2">
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                maxLength={1000}
                rows={2}
                placeholder="Type your message..."
                className="min-h-12 flex-1 resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold outline-none focus:border-teal-500"
              />
              <button
                type="submit"
                disabled={sendState === "sending" || !isFirebaseConfigured}
                className="inline-flex w-12 items-center justify-center rounded-lg bg-ember-500 text-white transition hover:bg-navy-950 disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
            {sendState === "error" ? (
              <p className="text-xs font-bold text-ember-600">{errorMessage || "Message not sent. Please try again."}</p>
            ) : null}
            <p className="text-[10px] font-semibold text-slate-400">
              Our team will reply here as soon as possible.
            </p>
          </form>
        </section>
      ) : null}

      <div className="flex items-center justify-end gap-3">
        {!isOpen ? (
          <a
            href={whatsAppLink(siteContent.brand.phone, "Hi Teekay, I'd like help importing from China.")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition hover:-translate-y-0.5 hover:scale-105"
          >
            <WhatsAppIcon className="h-6 w-6" />
          </a>
        ) : null}
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-navy-950 px-5 text-sm font-extrabold text-white shadow-2xl ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-teal-600"
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <span className="relative inline-flex">
              <MessageCircle className="h-5 w-5" />
              {hasNewReply ? (
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-red-500 ring-2 ring-navy-950 before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-red-500/60" />
              ) : (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-teal-400 ring-2 ring-navy-950 before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-teal-400/60" />
              )}
            </span>
          )}
          <span className={isOpen || !hasNewReply ? "hidden sm:inline" : "inline"}>
            {isOpen ? "Close chat" : hasNewReply ? "New reply from us" : siteContent.chat.openLabel}
          </span>
        </button>
      </div>
    </div>
  );
}
