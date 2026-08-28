"use client";

import {
  BotIcon,
  HeadphonesIcon,
  MessageCircleIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ChatChannel = "ai" | "staff";

type ChatMessage = {
  id: number;
  role: "assistant" | "user" | "system";
  content: string;
};

const quickQuestions = ["Tra cứu vận đơn", "Tính cước dự kiến", "Quy cách đóng gói"];

const initialMessages: Record<ChatChannel, ChatMessage[]> = {
  ai: [
    {
      id: 1,
      role: "assistant",
      content:
        "Chào bạn, mình là trợ lý giao diện mẫu của Pavex. Mình có thể gợi ý nơi tra cứu vận đơn, xem giá hoặc đọc hướng dẫn đóng gói.",
    },
  ],
  staff: [
    {
      id: 2,
      role: "system",
      content:
        "Kênh nhân viên chưa kết nối hệ thống hỗ trợ. Tin nhắn trong tab này chỉ hiển thị trên trình duyệt và chưa được gửi đi.",
    },
  ],
};

function getDemoAiReply(message: string) {
  const normalized = message.toLocaleLowerCase("vi");

  if (normalized.includes("vận đơn") || normalized.includes("tra cứu")) {
    return "Bạn mở trang Tra cứu vận đơn và nhập mã bắt đầu bằng PAVEX. Đây là hướng dẫn giao diện, chưa phải kết quả tra cứu trực tiếp.";
  }

  if (normalized.includes("cước") || normalized.includes("giá")) {
    return "Bạn có thể vào trang Bảng giá, nhập nơi gửi, nơi nhận và thông tin kiện hàng để nhận báo giá dự kiến.";
  }

  if (normalized.includes("đóng gói") || normalized.includes("kiện hàng")) {
    return "Bạn hãy kiểm tra trang Hướng dẫn đóng gói. Hàng dễ vỡ cần vật liệu chèn lót và nhãn cảnh báo phù hợp.";
  }

  if (normalized.includes("cấm") || normalized.includes("hạn chế")) {
    return "Danh mục Hàng hóa hạn chế sẽ giúp bạn kiểm tra trước khi tạo vận đơn. Nếu chưa chắc, hãy xác nhận với bộ phận hỗ trợ.";
  }

  return "Mình đang là bản mô phỏng frontend nên chỉ trả lời một số câu hỏi cơ bản. Bạn có thể hỏi về tra cứu vận đơn, giá cước hoặc đóng gói.";
}

export function SupportChatWidget() {
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<ChatChannel>("ai");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const nextMessageId = useRef(3);

  function appendMessage(target: ChatChannel, message: Omit<ChatMessage, "id">) {
    const nextMessage = { ...message, id: nextMessageId.current++ };

    setMessages((current) => ({
      ...current,
      [target]: [...current[target], nextMessage],
    }));
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();

    if (!content) {
      return;
    }

    appendMessage(channel, { role: "user", content });
    setDraft("");

    if (channel === "ai") {
      appendMessage("ai", { role: "assistant", content: getDemoAiReply(content) });
      return;
    }

    appendMessage("staff", {
      role: "system",
      content:
        "Nội dung vừa nhập chưa được gửi. Cần kết nối API hỗ trợ trước khi dùng kênh nhân viên thật.",
    });
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {open ? (
        <section
          aria-label="Hỗ trợ trực tuyến"
          className="flex h-[min(40rem,calc(100dvh-2rem))] w-[calc(100vw-2rem)] max-w-[24rem] flex-col overflow-hidden rounded-3xl border bg-background shadow-2xl shadow-primary/15"
        >
          <header className="flex items-center gap-3 bg-primary px-4 py-3.5 text-primary-foreground">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-white/15">
              <MessageCircleIcon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">Pavex hỗ trợ</p>
              <p className="truncate text-xs text-primary-foreground/75">
                Bản xem trước giao diện chat
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
              aria-label="Đóng hộp hỗ trợ"
              onClick={() => setOpen(false)}
            >
              <XIcon />
            </Button>
          </header>

          <div className="grid grid-cols-2 gap-1 border-b bg-muted/45 p-1.5">
            <button
              type="button"
              aria-pressed={channel === "ai"}
              onClick={() => setChannel("ai")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
                channel === "ai"
                  ? "bg-background text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <BotIcon className="size-4" />
              Chat với AI
            </button>
            <button
              type="button"
              aria-pressed={channel === "staff"}
              onClick={() => setChannel("staff")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
                channel === "staff"
                  ? "bg-background text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <HeadphonesIcon className="size-4" />
              Nhân viên
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4" aria-live="polite">
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/8 px-3 py-2 text-xs text-muted-foreground">
              {channel === "ai" ? (
                <SparklesIcon className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              ) : (
                <ShieldCheckIcon className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              )}
              {channel === "ai"
                ? "AI đang mô phỏng ở frontend, chưa kết nối mô hình thật."
                : "Chưa kết nối tổng đài; không nhập thông tin nhạy cảm."}
            </div>

            {messages[channel].map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <p
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6",
                    message.role === "user"
                      ? "rounded-br-md bg-primary text-primary-foreground"
                      : message.role === "system"
                        ? "rounded-bl-md border bg-background text-muted-foreground"
                        : "rounded-bl-md bg-muted text-foreground",
                  )}
                >
                  {message.content}
                </p>
              </div>
            ))}

            {channel === "ai" && messages.ai.length === 1 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    className="rounded-full border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                    onClick={() => setDraft(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <form className="border-t bg-background p-3" onSubmit={sendMessage}>
            <label htmlFor="support-chat-message" className="sr-only">
              Nội dung tin nhắn
            </label>
            <div className="flex items-end gap-2 rounded-2xl border bg-muted/20 p-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
              <textarea
                id="support-chat-message"
                rows={1}
                value={draft}
                maxLength={500}
                placeholder={
                  channel === "ai" ? "Hỏi trợ lý Pavex..." : "Nhập nội dung cần hỗ trợ..."
                }
                className="max-h-24 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
                onChange={(event) => setDraft(event.target.value)}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!draft.trim()}
                aria-label={channel === "ai" ? "Gửi cho trợ lý mẫu" : "Xem trước tin nhắn"}
              >
                <SendIcon />
              </Button>
            </div>
            <p className="mt-2 text-center text-[0.68rem] text-muted-foreground">
              {channel === "ai"
                ? "Câu trả lời chỉ mang tính minh họa giao diện."
                : "Tin nhắn chưa được chuyển tới nhân viên Pavex."}
            </p>
          </form>
        </section>
      ) : (
        <Button
          type="button"
          size="lg"
          className="h-14 rounded-full px-5 shadow-xl shadow-primary/25"
          aria-label="Mở hộp hỗ trợ"
          onClick={() => setOpen(true)}
        >
          <MessageCircleIcon className="size-5" />
          <span className="hidden sm:inline">Hỗ trợ</span>
        </Button>
      )}
    </div>
  );
}
