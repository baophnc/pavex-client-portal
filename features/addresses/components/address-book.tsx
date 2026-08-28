"use client";

import {
  AlertCircleIcon,
  HomeIcon,
  LoaderCircleIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  StarIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AddressRequestError,
  deleteAddress,
  getAddresses,
  getProvinces,
  getWards,
  setDefaultAddress,
} from "@/features/addresses/api/addresses";
import { getCurrentCustomer, ProfileRequestError } from "@/features/auth/api/profile";
import type {
  Province,
  UserAddress,
} from "@/lib/addresses/contracts";
import { cn } from "@/lib/utils";

import { AddressFormDialog } from "./address-form-dialog";

type LocationNames = Record<string, string>;

function sortAddresses(addresses: UserAddress[]) {
  return [...addresses].sort((left, right) => {
    if (left.isDefault !== right.isDefault) {
      return left.isDefault ? -1 : 1;
    }

    return Date.parse(right.updatedAt) - Date.parse(left.updatedAt);
  });
}

function errorMessage(error: unknown) {
  if (error instanceof AddressRequestError || error instanceof ProfileRequestError) {
    return error.message;
  }

  return "Không thể tải sổ địa chỉ. Vui lòng thử lại.";
}

function AddressBookSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-label="Đang tải sổ địa chỉ">
      {[0, 1].map((item) => (
        <div key={item} className="rounded-2xl border bg-card p-5">
          <div className="flex justify-between gap-4">
            <Skeleton className="h-10 w-36 rounded-xl" />
            <Skeleton className="size-9 rounded-lg" />
          </div>
          <Skeleton className="mt-5 h-4 w-2/3" />
          <Skeleton className="mt-3 h-4 w-1/2" />
          <Skeleton className="mt-3 h-4 w-5/6" />
          <div className="mt-5 flex gap-2 border-t pt-4">
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

type AddressCardProps = {
  address: UserAddress;
  provinceName: string;
  wardName: string;
  busyAction: string | null;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
};

function AddressCard({
  address,
  provinceName,
  wardName,
  busyAction,
  onEdit,
  onDelete,
  onSetDefault,
}: AddressCardProps) {
  const isBusy = busyAction !== null;

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
        address.isDefault && "border-primary/30 ring-1 ring-primary/8",
      )}
    >
      {address.isDefault ? (
        <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
      ) : null}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <HomeIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-heading text-lg font-black">
                {address.label}
              </h2>
              {address.isDefault ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-primary">
                  <StarIcon className="size-3 fill-current" />
                  Mặc định
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label={`Chỉnh sửa ${address.label}`}
          disabled={isBusy}
          onClick={onEdit}
        >
          <PencilIcon />
        </Button>
      </div>

      <dl className="mt-5 grid gap-3 text-sm">
        <div className="flex items-start gap-3">
          <UserRoundIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <dt className="sr-only">Người nhận</dt>
            <dd className="font-bold text-foreground">{address.contactName}</dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <PhoneIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <dt className="sr-only">Số điện thoại</dt>
            <dd className="text-muted-foreground">{address.contactPhone}</dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <dt className="sr-only">Địa chỉ</dt>
            <dd className="leading-6 text-muted-foreground">
              {address.addressLine}, {wardName}, {provinceName}
            </dd>
          </div>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
        {!address.isDefault ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            onClick={onSetDefault}
          >
            {busyAction === "default" ? (
              <LoaderCircleIcon className="animate-spin" />
            ) : (
              <StarIcon />
            )}
            Đặt mặc định
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
          disabled={isBusy}
          onClick={onDelete}
        >
          <Trash2Icon />
          Xóa
        </Button>
      </div>
    </article>
  );
}

export function AddressBook() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [locationNames, setLocationNames] = useState<LocationNames>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);
  const [addressToDelete, setAddressToDelete] = useState<UserAddress | null>(null);
  const [busyAddress, setBusyAddress] = useState<{
    id: string;
    action: "default" | "delete";
  } | null>(null);

  async function hydrateWardNames(nextAddresses: UserAddress[]) {
    const provinceCodes = [...new Set(nextAddresses.map((item) => item.provinceCode))];
    const results = await Promise.allSettled(
      provinceCodes.map(async (provinceCode) => ({
        provinceCode,
        wards: await getWards(provinceCode),
      })),
    );
    const names: LocationNames = {};

    for (const result of results) {
      if (result.status === "fulfilled") {
        for (const ward of result.value.wards) {
          names[ward.code] = ward.fullName;
        }
      }
    }

    setLocationNames(names);
  }

  async function reloadAddresses() {
    const nextAddresses = sortAddresses(await getAddresses());
    setAddresses(nextAddresses);
    await hydrateWardNames(nextAddresses);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadAddressBook() {
      try {
        const user = await getCurrentCustomer();

        if (cancelled) {
          return;
        }

        if (user.profileStatus !== "Completed") {
          router.replace(
            "/complete-profile?returnTo=%2Faccount%2Faddresses",
          );
          return;
        }

        const [nextAddresses, nextProvinces] = await Promise.all([
          getAddresses(),
          getProvinces(),
        ]);

        if (cancelled) {
          return;
        }

        const sortedAddresses = sortAddresses(nextAddresses);
        setAddresses(sortedAddresses);
        setProvinces(nextProvinces);
        await hydrateWardNames(sortedAddresses);
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (
          (error instanceof AddressRequestError ||
            error instanceof ProfileRequestError) &&
          error.code === "UNAUTHENTICATED"
        ) {
          router.replace("/login?returnTo=%2Faccount%2Faddresses");
          return;
        }

        setLoadError(errorMessage(error));
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadAddressBook();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function openCreateDialog() {
    setEditingAddress(null);
    setFormOpen(true);
  }

  function openEditDialog(address: UserAddress) {
    setEditingAddress(address);
    setFormOpen(true);
  }

  function handleSaved(savedAddress: UserAddress) {
    setAddresses((current) =>
      sortAddresses([
        ...current
          .filter((item) => item.id !== savedAddress.id)
          .map((item) =>
            savedAddress.isDefault ? { ...item, isDefault: false } : item,
          ),
        savedAddress,
      ]),
    );
    void hydrateWardNames([...addresses, savedAddress]);
    toast.success(
      editingAddress ? "Đã cập nhật địa chỉ" : "Đã thêm địa chỉ mới",
      {
        description: `Địa chỉ “${savedAddress.label}” đã được lưu vào sổ địa chỉ.`,
      },
    );
  }

  async function handleSetDefault(address: UserAddress) {
    if (busyAddress) {
      return;
    }

    setBusyAddress({ id: address.id, action: "default" });

    try {
      await setDefaultAddress(address.id);
      setAddresses((current) =>
        sortAddresses(
          current.map((item) => ({
            ...item,
            isDefault: item.id === address.id,
          })),
        ),
      );
      toast.success("Đã đặt địa chỉ mặc định", {
        description: `“${address.label}” sẽ được ưu tiên khi tạo vận đơn.`,
      });
    } catch (error) {
      toast.error("Không thể đặt địa chỉ mặc định", {
        description: errorMessage(error),
      });
    } finally {
      setBusyAddress(null);
    }
  }

  async function handleDelete() {
    if (!addressToDelete || busyAddress) {
      return;
    }

    const deletedAddress = addressToDelete;
    setBusyAddress({ id: deletedAddress.id, action: "delete" });

    try {
      await deleteAddress(deletedAddress.id);
      setAddresses((current) =>
        current.filter((item) => item.id !== deletedAddress.id),
      );
      setAddressToDelete(null);
      toast.success("Đã xóa địa chỉ", {
        description: `“${deletedAddress.label}” đã được xóa khỏi sổ địa chỉ.`,
      });
      void reloadAddresses().catch(() => {
        toast.warning("Chưa thể làm mới sổ địa chỉ", {
          description: "Tải lại trang để xem địa chỉ mặc định mới.",
        });
      });
    } catch (error) {
      toast.error("Không thể xóa địa chỉ", {
        description: errorMessage(error),
      });
    } finally {
      setBusyAddress(null);
    }
  }

  const provinceNames = Object.fromEntries(
    provinces.map((province) => [province.code, province.fullName]),
  );

  return (
    <>
      {loadError ? (
        <div
          role="alert"
          className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-destructive/20 bg-destructive/[0.05] p-4 text-sm text-destructive"
        >
          <div className="flex items-start gap-2">
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
            <p className="leading-6">{loadError}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => window.location.reload()}
          >
            Thử lại
          </Button>
        </div>
      ) : null}

      {isLoading ? (
        <AddressBookSkeleton />
      ) : addresses.length === 0 && !loadError ? (
        <div className="rounded-3xl border border-dashed bg-card px-6 py-14 text-center sm:px-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MapPinIcon className="size-7" />
          </span>
          <h2 className="mt-5 font-heading text-xl font-black">
            Chưa có địa chỉ nào
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Thêm địa chỉ thường dùng để tạo vận đơn nhanh hơn và hạn chế nhập sai
            thông tin giao nhận.
          </p>
          <Button type="button" size="lg" className="mt-6" onClick={openCreateDialog}>
            <PlusIcon />
            Thêm địa chỉ đầu tiên
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {addresses.map((address) => {
            const action =
              busyAddress?.id === address.id ? busyAddress.action : null;

            return (
              <AddressCard
                key={address.id}
                address={address}
                provinceName={provinceNames[address.provinceCode] ?? address.provinceCode}
                wardName={locationNames[address.wardCode] ?? address.wardCode}
                busyAction={action}
                onEdit={() => openEditDialog(address)}
                onDelete={() => setAddressToDelete(address)}
                onSetDefault={() => void handleSetDefault(address)}
              />
            );
          })}
        </div>
      )}

      {!isLoading && addresses.length > 0 ? (
        <Button
          type="button"
          size="lg"
          className="mt-5 w-full sm:w-auto"
          onClick={openCreateDialog}
        >
          <PlusIcon />
          Thêm địa chỉ
        </Button>
      ) : null}

      {formOpen ? (
        <AddressFormDialog
          open
          address={editingAddress}
          provinces={provinces}
          onOpenChange={setFormOpen}
          onSaved={handleSaved}
        />
      ) : null}

      <Dialog
        open={addressToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !busyAddress) {
            setAddressToDelete(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-black">Xóa địa chỉ?</DialogTitle>
            <DialogDescription className="leading-6">
              Địa chỉ “{addressToDelete?.label}” sẽ bị xóa khỏi sổ địa chỉ. Nếu
              đây là địa chỉ mặc định, hệ thống sẽ tự chọn địa chỉ còn lại lâu
              nhất.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busyAddress?.action === "delete"}
              onClick={() => setAddressToDelete(null)}
            >
              Giữ lại
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busyAddress?.action === "delete"}
              onClick={() => void handleDelete()}
            >
              {busyAddress?.action === "delete" ? (
                <LoaderCircleIcon className="animate-spin" />
              ) : (
                <Trash2Icon />
              )}
              Xóa địa chỉ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
