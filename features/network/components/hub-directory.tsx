"use client";

import {
  Building2Icon,
  LoaderCircleIcon,
  MapPinIcon,
  NetworkIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getProvinces } from "@/features/addresses/api/addresses";
import {
  findHubs,
  HubDirectoryError,
} from "@/features/network/api/hubs";
import type { Province } from "@/lib/addresses/contracts";
import type {
  PublicHub,
  PublicHubPage,
  PublicHubType,
} from "@/lib/network/contracts";

const pageSize = 24;

const hubTypeOptions: Array<{
  value: "" | PublicHubType;
  label: string;
}> = [
  { value: "", label: "Tất cả loại hub" },
  { value: "RegionalGateway", label: "Hub tổng vùng" },
  { value: "Provincial", label: "Hub tỉnh / thành" },
  { value: "Local", label: "Hub địa phương" },
];

const typePresentation: Record<
  PublicHubType,
  { label: string; icon: typeof MapPinIcon; className: string }
> = {
  RegionalGateway: {
    label: "Hub tổng vùng",
    icon: NetworkIcon,
    className: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  Provincial: {
    label: "Hub tỉnh / thành",
    icon: Building2Icon,
    className: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  Local: {
    label: "Hub địa phương",
    icon: MapPinIcon,
    className: "bg-primary/10 text-primary",
  },
};

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-shadow focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

function HubCard({
  hub,
  provinceName,
}: {
  hub: PublicHub;
  provinceName: string;
}) {
  const presentation = typePresentation[hub.type];
  const Icon = presentation.icon;

  return (
    <article className="group rounded-2xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${presentation.className}`}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-heading text-base font-black leading-6">
              {hub.name}
            </h3>
            <span className="rounded-full border bg-muted/40 px-2 py-1 font-mono text-[0.65rem] font-bold text-muted-foreground">
              {hub.code}
            </span>
          </div>
          <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
            <MapPinIcon className="mt-1 size-3.5 shrink-0" />
            <span>{hub.addressLine}</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2 border-t pt-3 text-xs font-semibold text-muted-foreground">
            <span>{presentation.label}</span>
            <span aria-hidden="true">•</span>
            <span>{provinceName}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function HubDirectorySkeleton() {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-44 rounded-2xl" />
      ))}
    </div>
  );
}

export function HubDirectory() {
  const [query, setQuery] = useState("");
  const [provinceCode, setProvinceCode] = useState("");
  const [hubType, setHubType] = useState<"" | PublicHubType>("");
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [page, setPage] = useState<PublicHubPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void getProvinces()
        .then(setProvinces)
        .catch(() => setProvinces([]));
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setError(null);

      void findHubs({
        query: query.trim() || undefined,
        provinceCode: provinceCode || undefined,
        type: hubType || undefined,
        offset: 0,
        limit: pageSize,
        signal: controller.signal,
      })
        .then(setPage)
        .catch((requestError) => {
          if (controller.signal.aborted) return;
          setPage(null);
          setError(
            requestError instanceof HubDirectoryError
              ? requestError.message
              : "Chưa thể tải danh sách hub.",
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [hubType, provinceCode, query]);

  const provinceNames = useMemo(
    () =>
      Object.fromEntries(
        provinces.map((province) => [province.code, province.fullName]),
      ),
    [provinces],
  );
  const hasFilters = Boolean(query || provinceCode || hubType);

  async function loadMore() {
    if (!page?.hasMore || isLoadingMore) return;

    setIsLoadingMore(true);
    setError(null);

    try {
      const nextPage = await findHubs({
        query: query.trim() || undefined,
        provinceCode: provinceCode || undefined,
        type: hubType || undefined,
        offset: page.items.length,
        limit: pageSize,
      });
      setPage({ ...nextPage, items: [...page.items, ...nextPage.items] });
    } catch (requestError) {
      setError(
        requestError instanceof HubDirectoryError
          ? requestError.message
          : "Chưa thể tải thêm hub.",
      );
    } finally {
      setIsLoadingMore(false);
    }
  }

  function clearFilters() {
    setQuery("");
    setProvinceCode("");
    setHubType("");
  }

  return (
    <div>
      <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_16rem_14rem_auto]">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              maxLength={200}
              className="h-11 rounded-xl pr-10 pl-10"
              placeholder="Tìm theo tên, mã hub hoặc địa chỉ…"
              aria-label="Tìm hub"
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                type="button"
                aria-label="Xóa từ khóa"
                className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                onClick={() => setQuery("")}
              >
                <XIcon className="size-4" />
              </button>
            ) : null}
          </div>

          <select
            value={provinceCode}
            className={selectClassName}
            aria-label="Lọc theo tỉnh thành"
            onChange={(event) => setProvinceCode(event.target.value)}
          >
            <option value="">Tất cả tỉnh / thành</option>
            {provinces.map((province) => (
              <option key={province.code} value={province.code}>
                {province.fullName}
              </option>
            ))}
          </select>

          <select
            value={hubType}
            className={selectClassName}
            aria-label="Lọc theo loại hub"
            onChange={(event) =>
              setHubType(event.target.value as "" | PublicHubType)
            }
          >
            {hubTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {hasFilters ? (
            <Button type="button" variant="outline" onClick={clearFilters}>
              <XIcon />
              Xóa lọc
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <p aria-live="polite">
          {isLoading ? (
            "Đang tìm hub…"
          ) : (
            <>
              Tìm thấy <strong className="text-foreground">{page?.total ?? 0}</strong>{" "}
              hub đang hoạt động
            </>
          )}
        </p>
        <p>Dữ liệu được đồng bộ từ mạng lưới Pavex.</p>
      </div>

      {error ? (
        <div role="alert" className="mt-5 rounded-xl border border-destructive/20 bg-destructive/[0.05] p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <HubDirectorySkeleton />
      ) : page && page.items.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {page.items.map((hub) => (
            <HubCard
              key={hub.id}
              hub={hub}
              provinceName={provinceNames[hub.provinceCode] ?? hub.provinceCode}
            />
          ))}
        </div>
      ) : !error ? (
        <div className="mt-6 rounded-3xl border border-dashed bg-card px-6 py-14 text-center">
          <MapPinIcon className="mx-auto size-12 text-muted-foreground/55" />
          <h3 className="mt-4 font-heading text-xl font-black">
            Không tìm thấy hub phù hợp
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Thử từ khóa khác hoặc xóa bớt bộ lọc.
          </p>
          {hasFilters ? (
            <Button type="button" variant="outline" className="mt-5" onClick={clearFilters}>
              Xóa bộ lọc
            </Button>
          ) : null}
        </div>
      ) : null}

      {page?.hasMore && !isLoading ? (
        <div className="mt-8 flex justify-center">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isLoadingMore}
            onClick={() => void loadMore()}
          >
            {isLoadingMore ? <LoaderCircleIcon className="animate-spin" /> : null}
            {isLoadingMore ? "Đang tải…" : "Xem thêm hub"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
