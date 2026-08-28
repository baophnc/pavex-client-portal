"use client";

import { CheckCircle2Icon, SendIcon } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";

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
  const [isValidated, setIsValidated] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    if (!form.reportValidity()) {
      return;
    }

    setIsValidated(true);
    toast.success("Biểu mẫu đã được kiểm tra", {
      description: "Dữ liệu chưa được gửi vì API tiếp nhận sẽ kết nối ở bước sau.",
    });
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
        className="grid gap-5 p-5 sm:p-7"
        onInput={() => setIsValidated(false)}
        onSubmit={handleSubmit}
      >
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
              name="evidence"
              type="file"
              className="h-auto min-h-11 py-2"
              accept="image/*,.pdf"
              multiple
            />
            <p className="text-xs leading-5 text-muted-foreground">
              Tệp chỉ được chọn để hoàn thiện giao diện, chưa được tải lên máy chủ.
            </p>
          </Field>
        )}

        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-xs leading-5 text-muted-foreground">
          Đây là biểu mẫu frontend cơ bản. Nút bên dưới chỉ kiểm tra dữ liệu trên
          trình duyệt; Pavex chưa tiếp nhận yêu cầu cho đến khi API được kết nối.
        </div>

        {isValidated && (
          <div
            className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
            role="status"
          >
            <CheckCircle2Icon className="mt-0.5 size-4 shrink-0" />
            Dữ liệu hợp lệ. Biểu mẫu đã sẵn sàng để nối API tiếp nhận ở bước sau.
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" size="lg" className="h-11 px-5">
            Kiểm tra biểu mẫu
            <SendIcon data-icon="inline-end" />
          </Button>
        </div>
      </form>
    </div>
  );
}
