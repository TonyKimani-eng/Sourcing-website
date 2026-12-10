"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Bell, BellOff, CheckCircle2, Phone, RotateCcw } from "lucide-react";
import {
  ChatMessage,
  ChatThread,
  markChatRead,
  sendAdminChatMessage,
  setChatStatus,
  subscribeToAdminChatMessages,
  subscribeToAdminChats
} from "@/lib/chat";
import { WhatsAppIcon, whatsAppLink } from "@/components/WhatsAppIcon";

type Filter = "open" | "done";

const alertsStorageKey = "teekay-admin-chat-alerts";

function phoneDigits(contact: string) {
  if (contact.includes("@")) return "";
  const digits = contact.replace(/\D/g, "");
  if (digits.length < 9) return "";
  // Turn local Kenyan numbers (07.., 01..) into international format for WhatsApp.
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  return digits;
}

function formatTime(ms: number) {
  const date = new Date(ms);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString([], { day: "numeric", month: "short" }) +
        " " +
        date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [880, 1320].forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + index * 0.18;
      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      oscillator.start(start);
      oscillator.stop(start + 0.3);
    });
  } catch {
    // Sound is a nice-to-have; ignore browsers that block it.
  }
}

export function AdminChatPanel() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [filter, setFilter] = useState<Filter>("open");
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState("");
  const [sendState, setSendState] = useState<"idle" | "sending" | "error">("idle");
  const [alertsOn, setAlertsOn] = useState(false);
  const seenUnread = useRef<Map<string, number> | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const baseTitle = useRef("");

  useEffect(() => subscribeToAdminChats(setThreads, () => undefined), []);

  useEffect(() => {
    setAlertsOn(window.localStorage.getItem(alertsStorageKey) === "on");
    baseTitle.current = document.title;
  }, []);

  const openThreads = threads.filter((thread) => thread.status === "open");
  const doneThreads = threads.filter((thread) => thread.status === "done");
  const visibleThreads = filter === "open" ? openThreads : doneThreads;
  const unreadCount = threads.filter((thread) => thread.unreadByAdmin > 0).length;

  // Sound + pop-up when a new customer message arrives.
  useEffect(() => {
    const previous = seenUnread.current;
    const next = new Map(threads.map((thread) => [thread.id, thread.updatedAtMs]));
    seenUnread.current = next;
    if (!previous) return; // First load: don't alert for old messages.

    const fresh = threads.filter(
      (thread) =>
        thread.lastSender === "visitor" &&
        thread.unreadByAdmin > 0 &&
        thread.updatedAtMs > (previous.get(thread.id) ?? 0)
    );
    if (!fresh.length || !alertsOn) return;

    playChime();
    if ("Notification" in window && Notification.permission === "granted") {
      const first = fresh[0];
      const note = new Notification(`New chat from ${first.visitorName}`, {
        body: first.lastMessage,
        tag: `teekay-chat-${first.id}`
      });
      note.onclick = () => {
        window.focus();
        setFilter("open");
        setActiveId(first.id);
        note.close();
      };
    }
  }, [threads, alertsOn]);

  // Show the unread count in the browser tab title.
  useEffect(() => {
    if (!baseTitle.current) return;
    document.title = unreadCount ? `(${unreadCount}) New chat · ${baseTitle.current}` : baseTitle.current;
  }, [unreadCount]);

  useEffect(() => () => {
    if (baseTitle.current) document.title = baseTitle.current;
  }, []);

  useEffect(() => {
    if (activeId && visibleThreads.some((thread) => thread.id === activeId)) return;
    setActiveId(visibleThreads[0]?.id ?? "");
  }, [activeId, visibleThreads]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return undefined;
    }
    return subscribeToAdminChatMessages(activeId, setMessages, () => setMessages([]));
  }, [activeId]);

  const activeThread = threads.find((thread) => thread.id === activeId);

  // Mark as read whenever you're looking at a chat that has something new.
  useEffect(() => {
    if (activeThread?.unreadByAdmin) void markChatRead(activeThread.id).catch(() => undefined);
  }, [activeThread?.id, activeThread?.unreadByAdmin]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  const toggleAlerts = async () => {
    if (alertsOn) {
      setAlertsOn(false);
      window.localStorage.setItem(alertsStorageKey, "off");
      return;
    }
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    setAlertsOn(true);
    window.localStorage.setItem(alertsStorageKey, "on");
    playChime();
  };

  const submitReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeId || !reply.trim()) return;
    setSendState("sending");
    try {
      await sendAdminChatMessage(activeId, reply);
      setReply("");
      setSendState("idle");
      if (filter === "done") setFilter("open");
    } catch {
      setSendState("error");
    }
  };

  const changeStatus = async (status: Filter) => {
    if (!activeThread) return;
    await setChatStatus(activeThread.id, status).catch(() => undefined);
  };

  const digits = activeThread ? phoneDigits(activeThread.visitorContact) : "";
  const email = activeThread?.visitorContact.includes("@") ? activeThread.visitorContact.trim() : "";

  return (
    <section id="chats" className="mb-10 scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-black uppercase text-teal-600">Website chat</p>
          <h2 className="mt-1 text-2xl font-black text-navy-950">Customer conversations</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleAlerts()}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-black transition ${
              alertsOn
                ? "border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100"
                : "border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
            }`}
            title="Plays a sound and shows a pop-up when a customer writes, while this page is open"
          >
            {alertsOn ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            {alertsOn ? "Sound & pop-up alerts on" : "Turn on sound & pop-up alerts"}
          </button>
          <div
            role={unreadCount ? "alert" : "status"}
            aria-live="polite"
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-black ${
              unreadCount
                ? "animate-pulse border-2 border-red-500 bg-red-600 text-white shadow-lg shadow-red-200"
                : "border border-teal-200 bg-teal-50 text-teal-800"
            }`}
          >
            <span aria-hidden="true" className={`h-3 w-3 rounded-full ${unreadCount ? "bg-white" : "bg-teal-500"}`} />
            {unreadCount
              ? `${unreadCount} chat${unreadCount === 1 ? "" : "s"} waiting for your reply`
              : "All chats caught up"}
          </div>
        </div>
      </div>

      <div className="grid min-h-[430px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft lg:grid-cols-[300px_1fr]">
        <aside className="flex max-h-[560px] flex-col border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="grid grid-cols-2 gap-1 border-b border-slate-200 p-2">
            {(["open", "done"] as Filter[]).map((item) => {
              const count = item === "open" ? openThreads.length : doneThreads.length;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`rounded-md px-3 py-2 text-xs font-black uppercase tracking-wide transition ${
                    filter === item ? "bg-navy-950 text-white" : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {item === "open" ? "Open" : "Done"} ({count})
                </button>
              );
            })}
          </div>
          <div className="flex-1 overflow-y-auto">
            {!visibleThreads.length ? (
              <p className="p-4 text-sm font-bold text-slate-500">
                {filter === "open" ? "No open chats. Nice work!" : "No finished chats yet."}
              </p>
            ) : null}
            {visibleThreads.map((thread) => (
              <button
                type="button"
                key={thread.id}
                onClick={() => setActiveId(thread.id)}
                className={`block w-full border-b border-slate-100 p-4 text-left transition ${
                  activeId === thread.id ? "bg-teal-500/10" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-black text-navy-950">{thread.visitorName}</span>
                  {thread.unreadByAdmin ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-600 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-white ring-2 ring-red-100">
                      <span aria-hidden="true" className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                      New
                    </span>
                  ) : (
                    <span className="shrink-0 text-[10px] font-bold text-slate-400">{formatTime(thread.updatedAtMs)}</span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs font-bold text-slate-500">
                  {thread.lastSender === "admin" ? "You: " : ""}
                  {thread.lastMessage}
                </p>
              </button>
            ))}
          </div>
        </aside>

        <div className="flex min-h-[430px] flex-col">
          {activeThread ? (
            <>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-black text-navy-950">{activeThread.visitorName}</p>
                  <p className="mt-0.5 truncate text-xs font-bold text-slate-500">{activeThread.visitorContact}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {digits ? (
                    <>
                      <a
                        href={whatsAppLink(digits, `Hi ${activeThread.visitorName}, this is Teekay replying to your website chat.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-2 text-xs font-black text-white hover:opacity-90"
                      >
                        <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                      </a>
                      <a
                        href={`tel:+${digits}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-navy-950 hover:bg-slate-50"
                      >
                        <Phone className="h-4 w-4" /> Call
                      </a>
                    </>
                  ) : null}
                  {email ? (
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-navy-950 hover:bg-slate-50"
                    >
                      Email
                    </a>
                  ) : null}
                  {activeThread.status === "open" ? (
                    <button
                      type="button"
                      onClick={() => void changeStatus("done")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-black text-white hover:bg-navy-950"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark done
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void changeStatus("open")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-navy-950 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-4 w-4" /> Reopen
                    </button>
                  )}
                </div>
              </header>
              <div className="max-h-[440px] flex-1 overflow-y-auto bg-[#f8fbff] p-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`mb-2 max-w-[82%] ${message.sender === "admin" ? "ml-auto text-right" : ""}`}
                  >
                    <p
                      className={`inline-block whitespace-pre-wrap rounded-lg p-3 text-left text-sm font-semibold leading-5 ${
                        message.sender === "admin"
                          ? "bg-navy-950 text-white"
                          : "bg-white text-navy-950 shadow-sm"
                      }`}
                    >
                      {message.text}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold text-slate-400">{formatTime(message.createdAtMs)}</p>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <form className="flex gap-2 border-t border-slate-200 p-3" onSubmit={submitReply}>
                <input
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  maxLength={1000}
                  required
                  placeholder="Reply on the website..."
                  className="min-h-11 flex-1 rounded-lg border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-teal-500"
                />
                <button
                  type="submit"
                  disabled={sendState === "sending"}
                  className="rounded-lg bg-teal-600 px-5 text-sm font-black text-white hover:bg-navy-950 disabled:opacity-60"
                >
                  Send
                </button>
              </form>
              {sendState === "error" ? (
                <p className="px-4 pb-3 text-xs font-bold text-ember-600">Reply failed. Try again.</p>
              ) : null}
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-6 text-sm font-bold text-slate-500">
              {filter === "open" ? "No chats waiting for you." : "Select a conversation."}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
