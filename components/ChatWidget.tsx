"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
import { cn } from "@/lib/utils";

interface ChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

type SourcePart = {
  type: "source-url" | "source-document";
  url?: string;
  title?: string;
};

/* Figma 17:1628 — RacheLLM chat widget (383×800), adapted to LxmnLLM branding.
   Empty state, header, and input box replicate the Figma node exactly;
   message bubbles reuse the same palette/fonts (Figma only specifies the
   empty state). Icons are the exact SVGs exported from the Figma node. */
const SUGGESTIONS = [
  "What are your interests outside of work?",
  "How can I contact you?",
  "What do you do for fun?",
];

export function ChatWidget({ isOpen, onClose }: ChatWidgetProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, status, stop, setMessages } = useChat({
    onError: (error) => {
      console.error("Chat error:", error);
    },
  });

  const isStreaming = status === "streaming" || status === "submitted";
  const hasMessages = messages.length > 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  useEffect(() => {
    if (isOpen) {
      textareaRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  const submitText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;
    sendMessage({ text: trimmed });
    setInput("");
    requestAnimationFrame(autoResize);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitText(input);
  };

  const handleReset = () => {
    stop();
    setMessages([]);
    setInput("");
    textareaRef.current?.focus();
  };

  const getMessageText = (message: (typeof messages)[number]) => {
    if (!message.parts) return "";
    return message.parts
      .filter((part) => part.type === "text")
      .map((part) => (part as { text: string }).text)
      .join("");
  };

  const getMessageSources = (
    message: (typeof messages)[number],
  ): SourcePart[] =>
    ((message.parts ?? []).filter(
      (part) => part.type === "source-url" || part.type === "source-document",
    ) as unknown) as SourcePart[];

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="LxmnLLM chat"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel — Figma 17:1628 width 383px, bg #f1f1f1; height fills the viewport */}
      <div className="animate-slide-in-right absolute top-0 right-0 flex h-dvh w-full flex-col bg-[#f1f1f1] sm:w-[383px]">
        {/* Header — Figma 17:1629: h-64, p-16, divider #32404f1a at 63px */}
        <div className="relative flex w-full shrink-0 items-start justify-between p-[16px]">
          <div className="flex h-[32px] shrink-0 items-center gap-[8px] p-[4px]">
            <div className="flex flex-col items-start">
              <p className="m-0 font-mono text-[15px] leading-[23.333px] font-normal whitespace-nowrap text-[#32404f] uppercase">
                LxmnLLM
              </p>
            </div>
            <div className="relative h-[28.5px] w-[16px] shrink-0">
              <button
                type="button"
                onClick={() => textareaRef.current?.focus()}
                className="absolute top-0 left-0 h-[22px] w-[16px] rounded-full focus-visible:ring-2 focus-visible:ring-[#e62e53] focus-visible:outline-none"
                aria-label="About LxmnLLM"
                title="About LxmnLLM"
              >
                <span className="absolute top-[6px] left-0 block size-[16px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt=""
                    src="/icons/chat/info.svg"
                    className="block size-full"
                  />
                </span>
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-[8px] self-stretch">
            <button
              type="button"
              onClick={handleReset}
              className="flex size-[28px] shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-[#e62e53] focus-visible:outline-none"
              aria-label="Reset chat"
              title="Reset chat"
            >
              <span className="block size-[15px] shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  src="/icons/chat/reset.svg"
                  className="block size-full"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex size-[28px] shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-[#e62e53] focus-visible:outline-none"
              aria-label="Close chat"
              title="Close chat"
            >
              <span className="block size-[15px] shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  src="/icons/chat/close.svg"
                  className="block size-full"
                />
              </span>
            </button>
          </div>

          <div
            className="absolute top-[63px] left-0 h-px w-full bg-[#32404f1a]"
            aria-hidden="true"
          />
        </div>

        {/* Body — Figma 17:1650: p-16, content bottom-anchored */}
        <div className="relative flex min-h-0 w-full flex-1 flex-col gap-[16px] overflow-clip p-[16px]">
          {hasMessages ? (
            <div
              className="flex min-h-0 flex-1 flex-col gap-[16px] overflow-y-auto [scrollbar-width:thin]"
              aria-live="polite"
            >
              {messages.map((message, index) => {
                const text = getMessageText(message);
                const sources = getMessageSources(message);
                const isLast = index === messages.length - 1;

                if (message.role === "user") {
                  return (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-[6px] border border-[#32404f1a] bg-[#fafcfd] px-[12px] py-[10px]">
                        <p className="m-0 font-sans text-[14px] leading-[20px] whitespace-pre-wrap text-[#32404f]">
                          {text}
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={message.id}>
                    <div className="font-sans text-[15px] leading-[22.5px] whitespace-pre-wrap text-[#32404f]">
                      {text}
                      {isStreaming && isLast && (
                        <span className="streaming-cursor" aria-hidden="true" />
                      )}
                    </div>
                    {sources.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {sources.map((source, i) => (
                          <li
                            key={i}
                            className="border border-[#32404f1a] bg-[#fafcfd] px-3 py-2"
                          >
                            <p className="m-0 font-mono text-[13px] leading-[19.5px] text-[#32404f]">
                              {source.title ?? source.url}
                            </p>
                            {source.url && (
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-block font-mono text-[13px] leading-[19.5px] text-[#32404fcc] underline-offset-4 hover:text-[#e62e53] hover:underline"
                              >
                                Read more →
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}

              {status === "submitted" && (
                <div
                  className="flex items-center gap-1.5"
                  aria-label="LxmnLLM is typing"
                >
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="size-1.5 animate-bounce rounded-full bg-[#32404f]"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className="flex w-full flex-1 flex-col items-start justify-end">
              {/* Heading — Figma 17:1652 */}
              <div className="flex h-[49px] w-full shrink-0 flex-col items-start pb-[16px]">
                <p className="font-heading m-0 text-[21.2px] leading-[32.978px] tracking-[-0.424px] whitespace-nowrap text-[#32404f]">
                  Hey, ask away.
                </p>
              </div>

              {/* Suggestions — Figma 17:1656: 3× 36px rows, gap 2px */}
              <div className="flex w-full shrink-0 flex-col gap-[2px] sm:w-[351px]">
                {SUGGESTIONS.map((suggestion) => (
                  <div key={suggestion} className="relative">
                    <button
                      type="button"
                      onClick={() => submitText(suggestion)}
                      className="-ml-[8px] flex h-[36px] w-[calc(100%+16px)] items-start gap-[4px] rounded-[6px] p-[8px] text-left transition-colors hover:bg-[#32404f0d] focus-visible:ring-2 focus-visible:ring-[#e62e53] focus-visible:outline-none sm:w-[367px]"
                    >
                      <span className="block shrink-0 pt-[0.25px]">
                        <span className="block size-[15px]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            alt=""
                            src="/icons/chat/corner-down-left.svg"
                            className="block size-full"
                          />
                        </span>
                      </span>
                      <span className="m-0 font-sans text-[14px] leading-[20px] whitespace-nowrap text-[#32404fcc]">
                        {suggestion}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input — Figma 17:1680: px-16 pb-16, box #fafcfd / border #32404f1a */}
        <form
          onSubmit={handleSubmit}
          className="flex w-full shrink-0 flex-col items-start px-[16px] pb-[16px]"
        >
          <div className="flex w-full shrink-0 flex-col items-start border border-solid border-[#32404f1a] bg-[#fafcfd] p-[8px]">
            <div className="flex w-full shrink-0 items-end gap-[8px]">
              <div className="flex max-h-[120px] min-h-[24px] min-w-px flex-1 flex-col items-start overflow-clip px-[8px] py-[4px]">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    autoResize();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Ask about Laxman..."
                  className="m-0 max-h-[104px] w-full resize-none border-0 bg-transparent p-0 font-sans text-[16px] leading-[24px] text-[#32404f] [box-shadow:none] outline-none placeholder:text-[#32404f80]"
                  rows={1}
                  disabled={status === "submitted"}
                  aria-label="Chat input"
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                className={cn(
                  "flex size-[32px] shrink-0 items-center justify-center rounded-full bg-transparent transition-opacity focus-visible:ring-2 focus-visible:ring-[#e62e53] focus-visible:outline-none",
                  input.trim() && !isStreaming ? "opacity-100" : "opacity-50",
                )}
                aria-label={
                  isStreaming ? "Sending..." : "Send message"
                }
                title="Send message"
              >
                <span className="block size-[16px] shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt=""
                    src="/icons/chat/arrow-up.svg"
                    className="block size-full"
                  />
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
