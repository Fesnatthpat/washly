"use client";

import { Heart, Star, Store, Ticket } from "lucide-react";
import { PROMO_COUPONS } from "@/lib/mock-data";
import { LaundryShop, PromoCoupon } from "@/lib/types";

interface CouponsViewProps {
  claimedShopCoupons: PromoCoupon[];
  favoriteShops: LaundryShop[];
  onApplyCoupon: (code: string) => void;
  onApplyShopCoupon: (shopId: string, code: string) => void;
  onSelectShop: (shopId: string) => void;
}

export default function CouponsView({
  claimedShopCoupons,
  favoriteShops,
  onApplyCoupon,
  onApplyShopCoupon,
  onSelectShop,
}: CouponsViewProps) {
  return (
    <div className="animate-fade pb-8">
      <header className="md:hidden sticky top-0 z-30 border-b border-[#E6EDF5] bg-white px-4 py-4">
        <h1 className="text-lg font-bold text-[#111827]">
          คูปองส่วนลด & ร้านโปรด
        </h1>
      </header>

      <div className="mx-auto max-w-5xl space-y-7 px-4 md:px-6 pt-4 md:pt-8">
        <div className="hidden md:block">
          <h1 className="text-2xl font-bold text-[#111827]">
            คูปองส่วนลด & ร้านโปรด
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            เก็บโค้ดส่วนลดที่ใช้ได้กับทุกร้าน และเข้าถึงร้านโปรดของคุณได้ทันที
          </p>
        </div>

        {/* Coupons */}
        <section className="space-y-3">
          <h2 className="text-sm md:text-base font-bold text-[#111827]">
            โค้ดส่วนลดที่ใช้ได้ทุกร้าน
          </h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {PROMO_COUPONS.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6EDF5] bg-white p-3.5 shadow-2xs"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF5FF] text-[#1677FF]">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-[#1677FF]">
                      {c.code}
                    </span>
                    <h3 className="text-sm font-bold text-[#111827] truncate">
                      {c.title}
                    </h3>
                    <p className="text-[11px] text-[#64748B]">
                      {c.description} • ถึง {c.expiresAt}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyCoupon(c.code)}
                  className="shrink-0 rounded-full bg-[#1677FF] px-3.5 py-1.5 text-xs font-semibold text-white active:scale-95 transition-transform cursor-pointer"
                >
                  ใช้เลย
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Claimed Shop Coupons */}
        <section className="space-y-3">
          <h2 className="text-sm md:text-base font-bold text-[#111827] flex items-center gap-1.5">
            <Store className="h-4 w-4 text-[#1677FF]" />
            คูปองเฉพาะร้านที่เก็บไว้ ({claimedShopCoupons.length})
          </h2>

          {claimedShopCoupons.length === 0 ? (
            <div className="rounded-2xl border border-[#E6EDF5] bg-white p-6 text-center text-xs text-[#64748B]">
              ยังไม่มีคูปองร้านค้า — เข้าไปที่หน้าร้านซักรีดที่สนใจแล้วกด &ldquo;เก็บคูปอง&rdquo; ได้เลย
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {claimedShopCoupons.map((c) => (
                <div
                  key={c.code}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#BFDBFE] bg-[#F8FBFF] p-3.5 shadow-2xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#1677FF]">
                        {c.code}
                      </span>
                      {c.shopName && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#475569] border border-[#E2E8F0] truncate">
                          {c.shopName}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-[#111827] truncate">
                      {c.title}
                    </h3>
                    <p className="text-[11px] text-[#64748B]">
                      {c.description} • ถึง {c.expiresAt}
                    </p>
                  </div>
                  {c.shopId && (
                    <button
                      type="button"
                      onClick={() => onApplyShopCoupon(c.shopId!, c.code)}
                      className="shrink-0 rounded-full bg-[#1677FF] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      ใช้ที่ร้าน
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Favorite Shops */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-[#111827] flex items-center gap-1.5">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            ร้านโปรดของฉัน ({favoriteShops.length})
          </h2>

          {favoriteShops.length === 0 ? (
            <div className="rounded-2xl border border-[#E6EDF5] bg-white p-6 text-center text-xs text-[#64748B]">
              กดรูปหัวใจที่หน้าร้านเพื่อบันทึกร้านซักรีดที่ใช้ประจำไว้ที่นี่
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {favoriteShops.map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => onSelectShop(shop.id)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-[#E6EDF5] bg-white p-3 text-left shadow-2xs active:scale-[0.99] cursor-pointer"
                >
                  <img
                    src={shop.coverImage}
                    alt={shop.name}
                    className="h-14 w-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#111827] truncate">
                      {shop.name}
                    </h3>
                    <p className="text-xs text-[#64748B] truncate">
                      {shop.neighborhood} • {shop.distanceKm} กม.
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-0.5 font-semibold text-[#111827]">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {shop.rating.toFixed(1)}
                      </span>
                      <span className="font-bold text-[#1677FF]">
                        เริ่มต้น ฿{shop.startingPrice}/{shop.startingUnit}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
