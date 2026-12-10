import { FirebaseApp, getApps, initializeApp } from "firebase/app";
import { Auth, getAuth, signInAnonymously } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  Firestore,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  writeBatch
} from "firebase/firestore";
import { db, firebaseConfig, isFirebaseConfigured } from "@/lib/firebase";

export function getChatErrorMessage(error: unknown) {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";

  if (code === "auth/operation-not-allowed") {
    return "Website chat is unavailable because Anonymous sign-in is disabled in Firebase Authentication.";
  }
  if (code === "permission-denied" || code === "firestore/permission-denied") {
    return "Website chat is blocked by Firestore rules. Deploy the latest firestore.rules file.";
  }
  if (code === "auth/network-request-failed" || code === "unavailable" || code === "firestore/unavailable") {
    return "Could not connect to website chat. Check your connection and try again.";
  }
  if (code) {
    return `Website chat failed (${code}). Check Firebase Authentication and Firestore configuration.`;
  }

  return "Website chat could not connect. Check Firebase Authentication and Firestore configuration.";
}

export type ChatMessage = {
  id: string;
  sender: "visitor" | "admin";
  text: string;
  createdAtMs: number;
};

export type ChatThread = {
  id: string;
  visitorName: string;
  visitorContact: string;
  lastMessage: string;
  lastSender: "visitor" | "admin";
  unreadByAdmin: number;
  status: "open" | "done";
  updatedAtMs: number;
};

export type PublicChatSummary = {
  lastSender: "visitor" | "admin";
  updatedAtMs: number;
};

let publicChatApp: FirebaseApp | null = null;
let publicChatAuth: Auth | null = null;
let publicChatDb: Firestore | null = null;

function getPublicChatServices() {
  if (!isFirebaseConfigured) {
    throw new Error("Chat is not configured yet.");
  }

  if (!publicChatApp) {
    publicChatApp =
      getApps().find((app) => app.name === "teekay-public-chat") ??
      initializeApp(firebaseConfig, "teekay-public-chat");
    publicChatAuth = getAuth(publicChatApp);
    publicChatDb = getFirestore(publicChatApp);
  }

  return { auth: publicChatAuth as Auth, firestore: publicChatDb as Firestore };
}

function getTime(value: unknown) {
  if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
    return value.toDate().getTime();
  }
  return Date.now();
}

export async function startOrResumePublicChat() {
  const services = getPublicChatServices();
  const user = services.auth.currentUser ?? (await signInAnonymously(services.auth)).user;
  return { chatId: user.uid, firestore: services.firestore };
}

export async function sendVisitorMessage(input: {
  visitorName: string;
  visitorContact: string;
  text: string;
}) {
  const { chatId, firestore } = await startOrResumePublicChat();
  const cleanText = input.text.trim().slice(0, 1000);

  const batch = writeBatch(firestore);
  batch.set(
    doc(firestore, "chats", chatId),
    {
      visitorUid: chatId,
      visitorName: input.visitorName.trim().slice(0, 80),
      visitorContact: input.visitorContact.trim().slice(0, 120),
      lastMessage: cleanText,
      lastSender: "visitor",
      unreadByAdmin: 1,
      status: "open",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  batch.set(doc(collection(firestore, "chats", chatId, "messages")), {
    sender: "visitor",
    text: cleanText,
    createdAt: serverTimestamp()
  });
  await batch.commit();

  return chatId;
}

export async function subscribeToPublicChatMessages(
  onChange: (messages: ChatMessage[]) => void,
  onError: (error: unknown) => void
) {
  const { chatId, firestore } = await startOrResumePublicChat();
  const unsubscribe = onSnapshot(
    collection(firestore, "chats", chatId, "messages"),
    (snapshot) => {
      onChange(
        snapshot.docs
          .map((messageDoc) => {
            const data = messageDoc.data();
            return {
              id: messageDoc.id,
              sender: data.sender === "admin" ? "admin" : "visitor",
              text: String(data.text ?? ""),
              createdAtMs: getTime(data.createdAt)
            } as ChatMessage;
          })
          .sort((first, second) => first.createdAtMs - second.createdAtMs)
      );
    },
    onError
  );

  return unsubscribe;
}

export async function subscribeToPublicChatSummary(
  onChange: (summary: PublicChatSummary | null) => void
) {
  const { chatId, firestore } = await startOrResumePublicChat();
  return onSnapshot(
    doc(firestore, "chats", chatId),
    (snapshot) => {
      const data = snapshot.data();
      if (!data) {
        onChange(null);
        return;
      }
      onChange({
        lastSender: data.lastSender === "admin" ? "admin" : "visitor",
        updatedAtMs: getTime(data.updatedAt)
      });
    },
    () => onChange(null)
  );
}

export function subscribeToAdminChats(
  onChange: (threads: ChatThread[]) => void,
  onError: () => void
) {
  if (!db) {
    onChange([]);
    return () => undefined;
  }

  return onSnapshot(collection(db, "chats"), (snapshot) => {
    onChange(
      snapshot.docs
        .map((chatDoc) => {
          const data = chatDoc.data();
          return {
            id: chatDoc.id,
            visitorName: String(data.visitorName ?? "Website visitor"),
            visitorContact: String(data.visitorContact ?? ""),
            lastMessage: String(data.lastMessage ?? ""),
            lastSender: data.lastSender === "admin" ? "admin" : "visitor",
            unreadByAdmin: Number(data.unreadByAdmin ?? 0),
            status: data.status === "done" ? "done" : "open",
            updatedAtMs: getTime(data.updatedAt)
          } as ChatThread;
        })
        .sort((first, second) => second.updatedAtMs - first.updatedAtMs)
    );
  }, onError);
}

export function subscribeToAdminChatMessages(
  chatId: string,
  onChange: (messages: ChatMessage[]) => void,
  onError: () => void
) {
  if (!db) {
    onChange([]);
    return () => undefined;
  }

  return onSnapshot(collection(db, "chats", chatId, "messages"), (snapshot) => {
    onChange(
      snapshot.docs
        .map((messageDoc) => {
          const data = messageDoc.data();
          return {
            id: messageDoc.id,
            sender: data.sender === "admin" ? "admin" : "visitor",
            text: String(data.text ?? ""),
            createdAtMs: getTime(data.createdAt)
          } as ChatMessage;
        })
        .sort((first, second) => first.createdAtMs - second.createdAtMs)
    );
  }, onError);
}

export async function sendAdminChatMessage(chatId: string, text: string) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  const cleanText = text.trim().slice(0, 1000);
  await addDoc(collection(db, "chats", chatId, "messages"), {
    sender: "admin",
    text: cleanText,
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(db, "chats", chatId), {
    lastMessage: cleanText,
    lastSender: "admin",
    unreadByAdmin: 0,
    status: "open",
    updatedAt: serverTimestamp()
  });
}

export async function markChatRead(chatId: string) {
  if (!db) return;
  await updateDoc(doc(db, "chats", chatId), { unreadByAdmin: 0 });
}

export async function setChatStatus(chatId: string, status: "open" | "done") {
  if (!db) return;
  await updateDoc(doc(db, "chats", chatId), { status, unreadByAdmin: 0 });
}
