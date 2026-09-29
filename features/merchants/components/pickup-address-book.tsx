"use client";

import {
  AlertCircleIcon,
  LoaderCircleIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  RefreshCwIcon,
  StarIcon,
  Trash2Icon,
  UserRoundIcon,
  WarehouseIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getProvinces } from "@/features/addresses/api/addresses";
import { getCurrentCustomer } from "@/features/auth/api/profile";
import {
  PickupAddressRequestError,
  deleteMerchantPickupAddress,
  getMerchantPickupAddresses,
  setDefaultMerchantPickupAddress,
} from "@/features/merchants/api/pickup-addresses";
import type { Province } from "@/lib/addresses/contracts";
import type { MerchantPickupAddress } from "@/lib/merchants/contracts";
import { isShipmentPhone } from "@/lib/shipments/phone";
import { cn } from "@/lib/utils";

import { PickupAddressFormDialog } from "./pickup-address-form-dialog";

function sortAddresses(addresses: MerchantPickupAddress[]) {
  return [...addresses].sort((left, right) => {
    if (left.isDefault !== right.isDefault) return left.isDefault ? -1 : 1;
    return Date.parse(right.updatedAt) - Date.parse(left.updatedAt);
  });
}

// The shipment form links here with ?editPickup=<id> when a pickup point cannot be
// used as a sender, so the merchant lands directly in the edit dialog.
function takeRequestedEditId() {
  const url = new URL(window.location.href);
  const id = url.searchParams.get("editPickup");
  if (!id) return null;

  url.searchParams.delete("editPickup");
  window.history.replaceState(window.history.state, "", url);
  return id;
}

function message(error: unknown) {
  return error instanceof PickupAddressRequestError
    ? error.message
    : "Không thể tải điểm lấy hàng. Vui lòng thử lại.";
}

export function PickupAddressBook() {
  const [addresses, setAddresses] = useState<MerchantPickupAddress[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [isMerchant, setIsMerchant] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState<MerchantPickupAddress | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void Promise.all([getCurrentCustomer(), getProvinces()])
      .then(async ([user, provinceItems]) => {
        if (cancelled) return;
        const merchant = user.roleCodes.includes("MERCHANT");
        setIsMerchant(merchant);
        setProvinces(provinceItems);

        if (!merchant) {
          setAddresses([]);
          setLoadError(null);
          return;
        }

        const pickupItems = await getMerchantPickupAddresses();
        if (!cancelled) {
          setAddresses(sortAddresses(pickupItems));
          setLoadError(null);

          const requestedEditId = takeRequestedEditId();
          const requested = pickupItems.find((item) => item.id === requestedEditId);
          if (requested) {
            setEditing(requested);
            setFormOpen(true);
          }
        }
      })
      .catch((error) => {
        if (!cancelled) setLoadError(message(error));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function refresh() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const items = await getMerchantPickupAddresses();
      setAddresses(sortAddresses(items));
    } catch (error) {
      setLoadError(message(error));
    } finally {
      setIsLoading(false);
    }
  }

  async function makeDefault(address: MerchantPickupAddress) {
    if (address.isDefault || busyId) return;
    setBusyId(address.id);
    try {
      await setDefaultMerchantPickupAddress(address.id);
      setAddresses((current) => sortAddresses(current.map((item) => ({
        ...item,
        isDefault: item.id === address.id,
      }))));
      toast.success(`${address.name} đã là điểm lấy hàng mặc định.`);
    } catch (error) {
      toast.error(message(error));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(address: MerchantPickupAddress) {
    if (busyId) return;
    if (!window.confirm(`Xóa điểm lấy hàng “${address.name}”?`)) return;

    setBusyId(address.id);
    try {
      await deleteMerchantPickupAddress(address.id);
      const items = await getMerchantPickupAddresses();
      setAddresses(sortAddresses(items));
      toast.success("Đã xóa điểm lấy hàng.");
    } catch (error) {
      toast.error(message(error));
    } finally {
      setBusyId(null);
    }
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(address: MerchantPickupAddress) {
    setEditing(address);
    setFormOpen(true);
  }

  const provinceNames = Object.fromEntries(
    provinces.map((province) => [province.code, province.fullName]),
  );

  return (
    <section id="merchant-pickup-addresses" className="mt-10 scroll-mt-24 border-t pt-10">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <WarehouseIcon className="size-5" />
            </span>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Merchant</p>
              <h2 className="font-heading text-2xl font-black">Điểm lấy hàng</h2>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Đây là địa chỉ vận hành của Merchant và được dùng làm người gửi khi tạo vận đơn.
            Nó tách biệt với sổ địa chỉ cá nhân phía trên.
          </p>
        </div>

        {isMerchant ? (
          <div className="flex gap-2">
            <Button type="button" variant="outline" disabled={isLoading} onClick={() => void refresh()}>
              <RefreshCwIcon className={cn(isLoading && "animate-spin")} />
              Cập nhật
            </Button>
            <Button type="button" onClick={openCreate}>
              <PlusIcon /> Thêm điểm lấy hàng
            </Button>
          </div>
        ) : null}
      </div>

      {isLoading ? (
        <div className="flex min-h-36 items-center justify-center rounded-2xl border bg-card">
          <LoaderCircleIcon className="size-6 animate-spin text-primary" />
        </div>
      ) : isMerchant === false ? (
        <div className="rounded-2xl border border-dashed bg-card p-6">
          <p className="font-black">Tính năng dành cho Merchant</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Đăng ký và được duyệt Merchant để thiết lập điểm lấy hàng phục vụ tạo vận đơn.
          </p>
          <Button render={<Link href="/merchant/onboarding" />} className="mt-4">
            Đăng ký Merchant
          </Button>
        </div>
      ) : loadError ? (
        <div role="alert" className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
          <div className="flex items-start gap-3">
            <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
            <div>
              <p>{loadError}</p>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => void refresh()}>
                Thử lại
              </Button>
            </div>
          </div>
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-7 text-center">
          <WarehouseIcon className="mx-auto size-9 text-muted-foreground" />
          <p className="mt-3 font-black">Chưa có điểm lấy hàng</p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            Bạn cần ít nhất một điểm lấy hàng trước khi tạo vận đơn. Điểm đầu tiên sẽ tự động được đặt làm mặc định.
          </p>
          <Button type="button" className="mt-4" onClick={openCreate}>
            <PlusIcon /> Thêm điểm lấy hàng đầu tiên
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {addresses.map((address) => {
            const busy = busyId === address.id;
            return (
              <article
                key={address.id}
                className={cn(
                  "relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm",
                  address.isDefault && "border-primary/30 ring-1 ring-primary/10",
                )}
              >
                {address.isDefault ? <div className="absolute inset-x-0 top-0 h-1 bg-primary" /> : null}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-heading text-lg font-black">{address.name}</h3>
                      {address.isDefault ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[0.68rem] font-black text-primary">
                          <StarIcon className="size-3 fill-current" /> Mặc định
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="icon" disabled={busy} aria-label={`Sửa ${address.name}`} onClick={() => openEdit(address)}>
                    <PencilIcon />
                  </Button>
                </div>

                <dl className="mt-5 grid gap-3 text-sm">
                  <div className="flex gap-3"><UserRoundIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span>{address.contactName}</span></div>
                  <div className="flex gap-3"><PhoneIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span>{address.contactPhone}</span></div>
                  <div className="flex gap-3"><MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span>{address.addressLine}{provinceNames[address.provinceCode] ? `, ${provinceNames[address.provinceCode]}` : ""}</span></div>
                </dl>

                {!isShipmentPhone(address.contactPhone) ? (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-5">
                    <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <p>
                      Số điện thoại này chưa dùng được để tạo vận đơn.{" "}
                      <button
                        type="button"
                        disabled={busy}
                        className="font-bold underline underline-offset-4"
                        onClick={() => openEdit(address)}
                      >
                        Cập nhật ngay
                      </button>
                    </p>
                  </div>
                ) : null}

                <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                  {!address.isDefault ? (
                    <Button type="button" variant="outline" size="sm" disabled={busyId !== null} onClick={() => void makeDefault(address)}>
                      {busy ? <LoaderCircleIcon className="animate-spin" /> : <StarIcon />}
                      Đặt mặc định
                    </Button>
                  ) : null}
                  <Button type="button" variant="ghost" size="sm" disabled={busyId !== null} className="text-destructive hover:text-destructive" onClick={() => void remove(address)}>
                    <Trash2Icon /> Xóa
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {isMerchant ? (
        <PickupAddressFormDialog
          key={`${editing?.id ?? "new"}-${formOpen ? "open" : "closed"}`}
          open={formOpen}
          address={editing}
          provinces={provinces}
          onOpenChange={setFormOpen}
          onSaved={(saved) => {
            setAddresses((current) => {
              const exists = current.some((item) => item.id === saved.id);
              const next = exists
                ? current.map((item) => item.id === saved.id ? saved : item)
                : [...current, saved];
              return sortAddresses(saved.isDefault
                ? next.map((item) => ({ ...item, isDefault: item.id === saved.id }))
                : next);
            });
            toast.success(editing ? "Đã cập nhật điểm lấy hàng." : "Đã thêm điểm lấy hàng.");
          }}
        />
      ) : null}
    </section>
  );
}
