"use client";

import { AlertCircleIcon, CheckCircle2Icon, LoaderCircleIcon, SendIcon } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type RequestFormKind = "career" | "claim" | "contact" | "support";

type BasicRequestFormProps = {
  kind: RequestFormKind;
};

const formContent: Record<
  RequestFormKind,
  {
    title: string;
    description: string;
    topicLabel: string;
    topics: readonly string[];
    messageLabel: string;
    messagePlaceholder: string;
  }
> = {
  contact: {
    title: "Thông tin liên hệ",
    description: "Để lại thông tin và nội dung bạn muốn Pavex phản hồi.",
    topicLabel: "Chủ đề liên hệ",
    topics: [
      "Tài khoản và hồ sơ",
      "Dịch vụ giao hàng",
      "Hợp tác kinh doanh",
      "Góp ý khác",
    ],
    messageLabel: "Nội dung cần trao đổi",
    messagePlaceholder: "Mô tả ngắn gọn nội dung bạn cần Pavex phản hồi...",
  },
  support: {
    title: "Yêu cầu hỗ trợ",
    description: "Chọn đúng nhóm vấn đề để yêu cầu được phân loại nhanh hơn.",
    topicLabel: "Nhóm vấn đề",
    topics: [
      "Tài khoản và xác thực",
      "Tạo hoặc quản lý vận đơn",
      "Tra cứu hành trình",
      "Cước phí và phụ phí",
      "Vấn đề khác",
    ],
    messageLabel: "Mô tả vấn đề",
    messagePlaceholder:
      "Bạn mong đợi điều gì, thực tế đang xảy ra gì và từ thời điểm nào?",
  },
  claim: {
    title: "Thông tin khiếu nại",
    description: "Khai báo sự việc và chuẩn bị bằng chứng để đối soát hành trình.",
    topicLabel: "Loại khiếu nại",
    topics: [
      "Giao nhận không đúng",
      "Hàng hóa hư hỏng",
      "Mất hàng hoặc thiếu hàng",
      "Sai cước phí",
      "Vấn đề khác",
    ],
    messageLabel: "Mô tả sự việc",
    messagePlaceholder:
      "Nêu tình trạng hàng, thời điểm phát hiện và phương án bạn đề nghị...",
  },
  career: {
    title: "Thông tin ứng viên",
    description:
      "Giới thiệu ngắn về bạn để Pavex có thể liên hệ khi có vị trí phù hợp.",
    topicLabel: "Nhóm công việc quan tâm",
    topics: [
      "Sản phẩm và công nghệ",
      "Vận hành mạng lưới",
      "Kinh doanh và đối tác",
      "Chăm sóc khách hàng",
      "Khác",
    ],
    messageLabel: "Giới thiệu ngắn",
    messagePlaceholder:
      "Kinh nghiệm nổi bật, điều bạn quan tâm và khu vực muốn làm việc...",
  },
};

const receiptLabels: Record<RequestFormKind, string> = {
  contact: "yêu cầu liên hệ",
  support: "yêu cầu hỗ trợ",
  claim: "khiếu nại",
  career: "hồ sơ ứng tuyển",
};

const MAX_FILES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

function fileProblem(data: FormData) {
  const files = data.getAll("attachments").filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length > MAX_FILES) return `Chỉ được đính kèm tối đa ${MAX_FILES} tệp.`;
  if (files.some((file) => file.size > MAX_FILE_BYTES)) return "Mỗi tệp phải nhỏ hơn 5 MB.";
  if (files.some((file) => !ALLOWED_FILE_TYPES.includes(file.type))) return "Chỉ nhận ảnh JPG, PNG, WEBP hoặc tệp PDF.";
  return null;
}

function errorMessage(payload: unknown) {
  const error = typeof payload === "object" && payload !== null ? (payload as { error?: { message?: unknown } }).error : null;
  return typeof error?.message === "string" ? error.message : "Chưa gửi được yêu cầu. Vui lòng thử lại.";
}

const fieldClassName =
  "h-11 rounded-xl bg-background px-3 shadow-xs focus-visible:ring-2";

function Field({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("grid gap-2", className)}>{children}</div>;
}

export function BasicRequestForm({ kind }: BasicRequestFormProps) {
  const content = formContent[kind];
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ code: string; email: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    if (!form.reportValidity()) {
      return;
    }

    const data = new FormData(form);
    const problem = fileProblem(data);
    if (problem) {
      setError(problem);
      return;
    }
    data.set("kind", kind);

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/support/requests", {
        method: "POST",
        body: data,
        credentials: "same-origin",
      });
      const payload = (await response.json().catch(() => null)) as { receipt?: { code?: unknown } } | null;
      const code = payload?.receipt?.code;
      if (!response.ok || typeof code !== "string") {
        setError(errorMessage(payload));
        return;
      }
      setReceipt({ code, email: String(data.get("email") ?? "") });
      form.reset();
    } catch {
      setError("Không có kết nối mạng. Vui lòng kiểm tra rồi gửi lại.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div role="status" className="grid justify-items-center gap-3 px-5 py-10 text-center sm:px-7">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2Icon className="size-6" />
          </span>
          <h2 className="font-heading text-xl font-black">Pavex đã nhận {receiptLabels[kind]} của bạn</h2>
          <p className="text-sm text-muted-foreground">Mã yêu cầu</p>
          <p className="font-mono text-2xl font-black tracking-wider">{receipt.code}</p>
          <p className="max-w-lg text-sm leading-6 text-muted-foreground">
            Pavex sẽ gửi email xác nhận kèm mã này tới <strong className="text-foreground">{receipt.email}</strong>.
            Bộ phận chăm sóc khách hàng sẽ phản hồi qua email hoặc số điện thoại bạn đã cung cấp.
          </p>
          <Button type="button" variant="outline" className="mt-2" onClick={() => setReceipt(null)}>
            Gửi yêu cầu khác
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="border-b bg-muted/45 px-5 py-5 sm:px-7">
        <h2 className="font-heading text-xl font-black">{content.title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {content.description}
        </p>
      </div>

      <form
        className="relative grid gap-5 p-5 sm:p-7"
        onInput={() => setError(null)}
        onSubmit={(event) => void handleSubmit(event)}
      >
        {/* Real visitors never see this field; bots that fill it are ignored by the server. */}
        <div aria-hidden="true" className="absolute -left-[10000px] size-px overflow-hidden">
          <label>
            Website
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field>
            <Label htmlFor={`${kind}-full-name`}>Họ và tên *</Label>
            <Input
              id={`${kind}-full-name`}
              name="fullName"
              autoComplete="name"
              className={fieldClassName}
              maxLength={100}
              placeholder="Nguyễn Văn An"
              required
            />
          </Field>
          <Field>
            <Label htmlFor={`${kind}-email`}>Email *</Label>
            <Input
              id={`${kind}-email`}
              name="email"
              type="email"
              autoComplete="email"
              className={fieldClassName}
              maxLength={160}
              placeholder="ban@example.com"
              required
            />
          </Field>
          <Field>
            <Label htmlFor={`${kind}-phone`}>Số điện thoại</Label>
            <Input
              id={`${kind}-phone`}
              name="phone"
              type="tel"
              autoComplete="tel"
              className={fieldClassName}
              inputMode="tel"
              maxLength={20}
              pattern="[0-9+() .-]{8,20}"
              placeholder="0901 234 567"
            />
          </Field>
          <Field>
            <Label htmlFor={`${kind}-topic`}>{content.topicLabel} *</Label>
            <select
              id={`${kind}-topic`}
              name="topic"
              className={cn(
                fieldClassName,
                "w-full border border-input text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30",
              )}
              defaultValue=""
              required
            >
              <option value="" disabled>
                Chọn một nội dung
              </option>
              {content.topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {(kind === "contact" || kind === "support" || kind === "claim") && (
          <Field>
            <Label htmlFor={`${kind}-tracking-code`}>
              Mã vận đơn {kind === "claim" ? "*" : "(nếu có)"}
            </Label>
            <Input
              id={`${kind}-tracking-code`}
              name="trackingCode"
              className={fieldClassName}
              maxLength={40}
              pattern="PAVEX[A-Za-z0-9-]+"
              placeholder="PAVEX..."
              required={kind === "claim"}
              title="Mã vận đơn phải bắt đầu bằng PAVEX"
            />
          </Field>
        )}

        {kind === "claim" && (
          <div className="grid gap-5 md:grid-cols-2">
            <Field>
              <Label htmlFor="claim-incident-date">Ngày phát hiện *</Label>
              <Input
                id="claim-incident-date"
                name="incidentDate"
                type="date"
                className={fieldClassName}
                required
              />
            </Field>
            <Field>
              <Label htmlFor="claim-amount">Giá trị đề nghị đối soát</Label>
              <Input
                id="claim-amount"
                name="claimedAmount"
                type="number"
                className={fieldClassName}
                inputMode="numeric"
                min="0"
                step="1000"
                placeholder="0 VND"
              />
            </Field>
          </div>
        )}

        {kind === "career" && (
          <Field>
            <Label htmlFor="career-portfolio">CV hoặc hồ sơ năng lực</Label>
            <Input
              id="career-portfolio"
              name="portfolioUrl"
              type="url"
              className={fieldClassName}
              placeholder="https://linkedin.com/in/..."
            />
          </Field>
        )}

        <Field>
          <Label htmlFor={`${kind}-message`}>{content.messageLabel} *</Label>
          <textarea
            id={`${kind}-message`}
            name="message"
            className="min-h-36 w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 dark:bg-input/30"
            maxLength={2000}
            minLength={20}
            placeholder={content.messagePlaceholder}
            required
          />
        </Field>

        {kind === "claim" && (
          <Field>
            <Label htmlFor="claim-evidence">Ảnh hoặc tài liệu bằng chứng</Label>
            <Input
              id="claim-evidence"
              name="attachments"
              type="file"
              className="h-auto min-h-11 py-2"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              multiple
            />
            <p className="text-xs leading-5 text-muted-foreground">
              Tối đa 5 tệp ảnh (JPG, PNG, WEBP) hoặc PDF, mỗi tệp dưới 5 MB.
            </p>
          </Field>
        )}

        {error ? (
          <div
            className="flex items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-5 text-muted-foreground">
            Bạn sẽ nhận mã yêu cầu ngay sau khi gửi.
          </p>
          <Button type="submit" size="lg" className="h-11 px-5" disabled={submitting}>
            {submitting ? "Đang gửi…" : "Gửi yêu cầu"}
            {submitting ? <LoaderCircleIcon data-icon="inline-end" className="animate-spin" /> : <SendIcon data-icon="inline-end" />}
          </Button>
        </div>
      </form>
    </div>
  );
}
