import { useServerFn } from "@tanstack/react-start";
import { Headset, MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { askSupportBot } from "@/lib/chat.functions";
import { SUPPORT, mailtoLink, whatsappLink } from "@/lib/support";

const FALLBACK_URL = "https://greatchecker.lovable.app/api/public/support-chat";

type Msg = { role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hi! I'm the Great Media Checker assistant. Ask me anything — about checks, credits, reports, plans, or any other question. If you'd rather speak to a person, tap 'Human agent' at the top.",
};

const SUGGESTIONS = [
  "How does the similarity check work?",
  "How do credits work?",
  "Which files can I upload?",
];

export function SupportChat() {
  const ask = useServerFn(askSupportBot);
  const [open, setOpen] = useState(false);
  const [showAgent, setShowAgent] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const payload = next.slice(-20).map((m) => ({ role: m.role, content: m.content }));
      let reply: string;
      try {
        reply = (await ask({ data: { messages: payload } })).reply;
      } catch {
        // Hosts without their own AI (e.g. Vercel) ask the main site directly.
        const r = await fetch(FALLBACK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: payload }),
        });
        const b = (await r.json().catch(() => null)) as { reply?: string; error?: string } | null;
        if (!r.ok || !b?.reply) throw new Error(b?.error || "The assistant is busy. Please try again.");
        reply = b.reply;
      }
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (error) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again or talk to a human agent.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close support chat" : "Open support chat"}
        className="bg-primary text-primary-foreground fixed right-4 bottom-4 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className="border-border/70 bg-background fixed right-2 bottom-20 z-50 flex max-h-[min(70vh,560px)] w-[min(calc(100vw-1rem),380px)] flex-col overflow-hidden rounded-2xl border shadow-2xl sm:right-6 sm:bottom-24">
          <div className="border-border/60 bg-card/60 flex items-center justify-between border-b px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Great Media Checker assistant</p>
              <p className="text-muted-foreground text-xs">Answers questions any time</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAgent((v) => !v)}
              className="text-primary flex items-center gap-1 text-xs font-medium"
            >
              <Headset className="h-4 w-4" /> Human agent
            </button>
          </div>

          {showAgent && (
            <div className="border-border/60 bg-muted/40 space-y-2 border-b px-4 py-3 text-xs">
              <p className="text-muted-foreground">Reach a person directly:</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="h-8">
                  <a
                    href={whatsappLink(
                      "Hello Great Media Checker, I would like to speak to an agent.",
                    )}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    WhatsApp {SUPPORT.whatsappNumber}
                  </a>
                </Button>
                <Button asChild size="sm" variant="secondary" className="h-8">
                  <a
                    href={mailtoLink(
                      "Support request — Great Media Checker",
                      "Hello, I would like help with:",
                    )}
                  >
                    Email us
                  </a>
                </Button>
              </div>
            </div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "bg-primary text-primary-foreground ml-auto max-w-[85%] rounded-2xl rounded-br-sm px-3 py-2 text-sm whitespace-pre-wrap"
                    : "bg-muted max-w-[90%] rounded-2xl rounded-bl-sm px-3 py-2 text-sm leading-6 whitespace-pre-wrap"
                }
              >
                {m.content}
              </div>
            ))}
            {busy && (
              <div className="bg-muted text-muted-foreground max-w-[60%] rounded-2xl rounded-bl-sm px-3 py-2 text-sm">
                Typing…
              </div>
            )}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="border-border/70 text-muted-foreground hover:text-foreground rounded-full border px-3 py-1 text-xs"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
            className="border-border/60 flex items-center gap-2 border-t px-3 py-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question…"
              aria-label="Your message"
              className="h-9"
            />
            <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={busy}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
