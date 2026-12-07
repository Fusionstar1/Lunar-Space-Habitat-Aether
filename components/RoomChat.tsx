"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Room } from "@/content/rooms";
import { SUGGESTED_QUESTIONS } from "@/lib/roomAnswers";
import { PressButton, SPRING, SPRING_SNAPPY } from "./motion";

/** Ask-a-question drawer for one room. The server grounds every answer in that room's notes. */

const MAX_QUESTION_CHARS = 300;
const REQUEST_TIMEOUT_MS = 25_000;

interface Message {
  id: number;
  role: "visitor" | "aether";
  text: string;
  fromNotes?: boolean;
}

function readAnswer(data: unknown): { answer: string; source: string } | null {
  if (typeof data !== "object" || data === null) return null;
  const { answer, source } = data as Record<string, unknown>;
  return typeof answer === "string" && answer.length > 0 ? { answer, source: typeof source === "string" ? source : "notes" } : null;
}

export function RoomChat({ room }: { room: Room }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputId = useId();

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages, pending]);

  const ask = async (question: string) => {
    const text = question.trim().slice(0, MAX_QUESTION_CHARS);
    if (!text || pending) return;
    setDraft("");
    setPending(true);
    setMessages((list) => [...list, { id: nextId.current++, role: "visitor", text }]);
    let reply: Message;
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomId: room.id, question: text }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const data: unknown = await response.json().catch(() => null);
      const parsed = response.ok ? readAnswer(data) : null;
      if (parsed) reply = { id: nextId.current++, role: "aether", text: parsed.answer, fromNotes: parsed.source !== "ai" };
      else {
        const reason = typeof data === "object" && data !== null && typeof (data as { error?: unknown }).error === "string" ? (data as { error: string }).error : "I could not get an answer just now. Try again.";
        reply = { id: nextId.current++, role: "aether", text: reason };
      }
    } catch (error) {
      console.error("Room chat request failed", error);
      reply = { id: nextId.current++, role: "aether", text: "I could not reach the server. Check your connection and try again." };
    }
    setMessages((list) => [...list, reply]);
    setPending(false);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(draft);
  };

  return (
    <div className="chat">
      <div className="chat-log" aria-live="polite">
        {messages.length === 0 ? <p className="chat-hint">Ask anything about the {room.name.toLowerCase()}. Answers come from our project notes for this room.</p> : null}
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div key={message.id} className={`chat-msg chat-${message.role}`} initial={{ opacity: 0, y: 10, scale: 0.96, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }} transition={SPRING_SNAPPY}>
              {message.text}
              {message.fromNotes ? <span className="chat-source">From our room notes</span> : null}
            </motion.div>
          ))}
          {pending ? (
            <motion.div key="pending" className="chat-msg chat-aether chat-pending" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={SPRING_SNAPPY} aria-label="Thinking">
              <span />
              <span />
              <span />
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div ref={endRef} />
      </div>
      <div className="chat-chips">
        {SUGGESTED_QUESTIONS.map((question) => (
          <PressButton key={question} type="button" disabled={pending} onClick={() => void ask(question)}>
            {question}
          </PressButton>
        ))}
      </div>
      <form className="chat-form" onSubmit={onSubmit}>
        <label htmlFor={inputId} className="sr-only">
          Your question about the {room.name}
        </label>
        <input id={inputId} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={MAX_QUESTION_CHARS} placeholder="Type a question" autoComplete="off" />
        <PressButton type="submit" className="button primary" disabled={pending || draft.trim().length === 0}>
          Ask
        </PressButton>
      </form>
    </div>
  );
}

/** The drawer that springs open under the room title. */
export function RoomChatDrawer({ room, open }: { room: Room; open: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div key="chat" className="chat-drawer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={SPRING}>
          <RoomChat room={room} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
