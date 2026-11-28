"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Ticket,
  Truck,
  Users,
  X,
} from "lucide-react";
import { CartItem, LaundryShop } from "@/lib/types";

interface ShopDetailViewProps {
  shop: LaundryShop;
  isFavorite: boolean;
  onToggleFavorite: (shopId: string) => void;
  claimedCouponCodes: string[];
  onClaimCoupon: (code: string, shopName: string) => void;
  onApplyShopCoupon: (shopId: string, code: string) => void;
  cartShopId: string | null;
  cartShopName?: string;
  cart: CartItem[];
  onBack: () => void;
  onUpdateQuantity: (shopId: string, serviceId: string, delta: number) => void;
  onOpenCart: () => void;
}

export default function ShopDetailView({
  shop,
  isFavorite,
  onToggleFavorite,
  claimedCouponCodes,
  onClaimCoupon,
  onApplyShopCoupon,
  cartShopId,
  cartShopName,
  cart,
  onBack,
  onUpdateQuantity,
  onOpenCart,
}: ShopDetailViewProps) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const photos =
    shop.gallery && shop.gallery.length > 0
      ? shop.gallery
      : [{ url: shop.coverImage, caption: shop.name }];
  const currentPhoto = photos[activePhotoIdx] ?? photos[0];

  const goPrevPhoto = () => {
    setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const goNextPhoto = () => {
    setActivePhotoIdx((prev) => (prev + 1) % photos.length);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
      }
      if (e.key === "ArrowRight") {
        setActivePhotoIdx((prev) => (prev + 1) % photos.length);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, photos.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) goNextPhoto();
        else goPrevPhoto();
      }
    }
    touchStartX.current = null;
  };

  const isCartFromThisShop = cartShopId === shop.id;
  const isCartFromOtherShop =
    cart.length > 0 && cartShopId !== null && cartShopId !== shop.id;

  const thisShopItems = isCartFromThisShop
    ? cart
        .map((c) => {
          const svc = shop.services.find((s) => s.id === c.serviceId);
          return svc ? { ...c, service: svc } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
    : [];

  const subtotal = thisShopItems.reduce(
    (sum, item) => sum + item.service.price * item.quantity,
    0
  );
  const totalCount = thisShopItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div className="pb-12">
      {/* Desktop Back Bar */}
      <div className="hidden md:flex mx-auto max-w-6xl items-center justify-between px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475569] hover:text-[#1677FF] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>กลับไปดูร้านอื่น</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleFavorite(shop.id)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155] hover:border-rose-200 cursor-pointer"
        >
          <Heart
            className={`h-3.5 w-3.5 ${
              isFavorite ? "fill-rose-500 text-rose-500" : "text-[#64748B]"
            }`}
          />
          <span>{isFavorite ? "บันทึกเป็นร้านโปรดแล้ว" : "บันทึกร้านโปรด"}</span>
        </button>
      </div>

      {/* Mobile Full-bleed Swipeable Photo Header */}
      <div
        className="md:hidden relative h-60 w-full bg-slate-200 select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={currentPhoto.url}
          alt={currentPhoto.caption}
          onClick={() => setIsLightboxOpen(true)}
          className="h-full w-full object-cover cursor-pointer"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/25" />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="ย้อนกลับ"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[#111827] shadow-sm cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(shop.id)}
            aria-label="ร้านโปรด"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/92 shadow-sm cursor-pointer"
          >
            <Heart
              className={`h-5 w-5 ${
                isFavorite ? "fill-rose-500 text-rose-500" : "text-[#475569]"
              }`}
            />
          </button>
        </div>
        <span className="absolute bottom-8 left-4 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          {shop.neighborhood} • ห่าง {shop.distanceKm} กม.
        </span>
        <span className="absolute bottom-8 right-4 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
          {activePhotoIdx + 1} / {photos.length}
        </span>
      </div>

      {/* Responsive Body */}
      <div className="mx-auto max-w-6xl md:px-6">
        <div className="relative -mt-5 md:mt-0 rounded-t-3xl md:rounded-none bg-white md:bg-transparent px-4 pt-4 md:p-0">
          {/* Mobile 5-Photo Thumbnail Strip */}
          <div className="md:hidden grid grid-cols-5 gap-1.5 mb-4">
            {photos.map((photo, idx) => (
              <button
                key={`${photo.url}-${idx}`}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`relative aspect-[4/3] overflow-hidden rounded-lg transition-all cursor-pointer ${
                  idx === activePhotoIdx
                    ? "ring-2 ring-[#1677FF] ring-offset-1"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="grid gap-7 lg:grid-cols-12 items-start">
            {/* Left / Main Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Desktop Showcase Card with 5-Photo Interactive Gallery */}
              <div className="md:rounded-3xl md:border md:border-[#E6EDF5] md:bg-white md:overflow-hidden md:shadow-2xs">
                <div className="hidden md:block">
                  <div className="group relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                    <img
                      src={currentPhoto.url}
                      alt={currentPhoto.caption}
                      onClick={() => setIsLightboxOpen(true)}
                      className="h-full w-full object-cover cursor-zoom-in transition-all duration-300"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />

                    {/* Prev / Next Arrows */}
                    <button
                      type="button"
                      onClick={goPrevPhoto}
                      aria-label="รูปก่อนหน้า"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/88 text-[#111827] shadow-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNextPhoto}
                      aria-label="รูปถัดไป"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/88 text-[#111827] shadow-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>

                    <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                        {currentPhoto.caption}
                      </span>
                      <span className="rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                        {activePhotoIdx + 1} / {photos.length}
                      </span>
                    </div>
                  </div>

                  {/* Desktop 5-Thumbnail Selector Strip */}
                  <div className="grid grid-cols-5 gap-2.5 bg-[#F8FAFC] p-3 border-b border-[#EEF3F8]">
                    {photos.map((photo, idx) => (
                      <button
                        key={`${photo.url}-${idx}`}
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`relative aspect-[4/3] overflow-hidden rounded-xl transition-all cursor-pointer ${
                          idx === activePhotoIdx
                            ? "ring-2 ring-[#1677FF] ring-offset-2"
                            : "opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={photo.url}
                          alt={photo.caption}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:p-6 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h1 className="text-xl md:text-2xl font-bold text-[#111827]">
                        {shop.name}
                      </h1>
                      <p className="text-xs text-[#64748B]">
                        {shop.englishName}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-xl bg-[#EDF5FF] px-2.5 py-1 text-xs font-bold text-[#0958D9] shrink-0">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{shop.rating.toFixed(1)}</span>
                      <span className="font-normal text-[#64748B]">
                        ({shop.reviewCount})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs md:text-sm text-[#475569]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0958D9]">
                      <Users className="h-3.5 w-3.5 text-[#1677FF]" />
                      ใช้บริการแล้ว {shop.usageCount.toLocaleString()}+ ครั้ง
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#1677FF]" />
                      {shop.openHours}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-[#1677FF]" />
                      ส่งฟรีเมื่อครบ ฿{shop.freeDeliveryMin}
                    </span>
                  </div>

                  <p className="text-xs md:text-sm text-[#475569] leading-relaxed">
                    {shop.story}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {shop.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="inline-flex items-center gap-1 rounded-full bg-[#F1F6FC] px-2.5 py-1 text-[11px] font-medium text-[#0958D9]"
                      >
                        <Check className="h-3 w-3" />
                        {hl}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-start gap-1.5 rounded-xl bg-[#F8FAFC] p-2.5 text-xs text-[#64748B]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1677FF] mt-0.5" />
                    <span>{shop.address}</span>
                  </div>
                </div>
              </div>

              {isCartFromOtherShop && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs md:text-sm text-amber-900">
                  ตะกร้าปัจจุบันเป็นของร้าน <strong>{cartShopName}</strong> หากเพิ่มรายการร้านนี้
                  ระบบจะสลับตะกร้าเป็นร้าน <strong>{shop.name}</strong> แทน
                </div>
              )}

              {/* Shop-Specific Claimable Coupons */}
              {shop.coupons && shop.coupons.length > 0 && (
                <section className="md:rounded-3xl md:border md:border-[#E6EDF5] md:bg-white md:p-5 space-y-3 border-t border-[#E6EDF5] pt-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm md:text-base font-bold text-[#111827] flex items-center gap-1.5">
                      <Ticket className="h-4 w-4 text-[#1677FF]" />
                      คูปองส่วนลดของร้านนี้
                    </h2>
                    <span className="text-[11px] text-[#64748B]">
                      กดเก็บเพื่อใช้ลดในตะกร้า
                    </span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {shop.coupons.map((coupon) => {
                      const isClaimed = claimedCouponCodes.includes(
                        coupon.code
                      );
                      const badgeText =
                        coupon.type === "percent"
                          ? `ลด ${coupon.value}%`
                          : coupon.type === "free_delivery"
                          ? "ส่งฟรี"
                          : `ลด ฿${coupon.value}`;

                      return (
                        <div
                          key={coupon.code}
                          className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                            isClaimed
                              ? "border-[#BFDBFE] bg-[#F4F9FF]"
                              : "border-dashed border-[#93C5FD] bg-[#FAFCFF]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#EDF5FF] text-[#0958D9]">
                              <span className="text-xs font-extrabold leading-tight">
                                {badgeText}
                              </span>
                              <span className="font-mono text-[9px] text-[#1677FF]">
                                {coupon.code}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#111827] truncate">
                                {coupon.title}
                              </p>
                              <p className="text-[11px] text-[#64748B] truncate">
                                {coupon.description}
                              </p>
                              <p className="text-[10px] text-[#94A3B8]">
                                ถึง {coupon.expiresAt}
                              </p>
                            </div>
                          </div>

                          {isClaimed ? (
                            <button
                              type="button"
                              onClick={() =>
                                onApplyShopCoupon(shop.id, coupon.code)
                              }
                              className="shrink-0 rounded-full border border-[#1677FF] bg-white px-3 py-1.5 text-[11px] font-bold text-[#1677FF] hover:bg-[#1677FF] hover:text-white transition-colors cursor-pointer"
                            >
                              ใช้เลย
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onClaimCoupon(coupon.code, shop.name)
                              }
                              className="shrink-0 rounded-full bg-[#1677FF] px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:bg-[#0958D9] active:scale-95 transition-all cursor-pointer"
                            >
                              เก็บคูปอง
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Service Menu */}
              <section className="md:rounded-3xl md:border md:border-[#E6EDF5] md:bg-white md:p-6 space-y-3 border-t border-[#E6EDF5] pt-4">
                <h2 className="text-base md:text-lg font-bold text-[#111827]">
                  บริการและราคาของร้าน
                </h2>
                <div className="divide-y divide-[#EFF4F9]">
                  {shop.services.map((service) => {
                    const qty = isCartFromThisShop
                      ? cart.find((c) => c.serviceId === service.id)
                          ?.quantity ?? 0
                      : 0;
                    return (
                      <div
                        key={service.id}
                        className="flex items-center justify-between gap-3 py-3.5 md:py-4"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm md:text-base font-bold text-[#111827]">
                              {service.name}
                            </h3>
                            {service.popular && (
                              <span className="rounded bg-[#EDF5FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#1677FF] shrink-0">
                                ยอดนิยม
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#64748B] leading-relaxed">
                            {service.description}
                          </p>
                          <div className="flex items-center gap-2 pt-0.5">
                            <span className="text-sm md:text-base font-bold text-[#1677FF]">
                              ฿{service.price}
                              <span className="text-xs font-normal text-[#64748B]">
                                /{service.unit}
                              </span>
                            </span>
                            <span className="text-[11px] text-[#94A3B8]">
                              • {service.turnaroundHours} ชม.
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(shop.id, service.id, 1)
                              }
                              className="inline-flex h-8 w-8 md:w-auto md:px-3.5 md:gap-1 items-center justify-center rounded-full bg-[#1677FF] text-white text-xs font-semibold shadow-xs hover:bg-[#0958D9] active:scale-95 transition-all cursor-pointer"
                            >
                              <Plus className="h-4 w-4" />
                              <span className="hidden md:inline">เพิ่ม</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EDF5FF] p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(shop.id, service.id, -1)
                                }
                                aria-label="ลดจำนวน"
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#111827] shadow-2xs cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-4 text-center text-xs font-bold text-[#0958D9]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(shop.id, service.id, 1)
                                }
                                aria-label="เพิ่มจำนวน"
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1677FF] text-white cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Reviews */}
              <section className="md:rounded-3xl md:border md:border-[#E6EDF5] md:bg-white md:p-6 space-y-3 border-t border-[#E6EDF5] pt-4">
                <h2 className="text-base md:text-lg font-bold text-[#111827]">
                  รีวิวจากลูกค้า ({shop.reviewCount})
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {shop.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-[#F8FAFC] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#111827]">
                          {rev.author}{" "}
                          <span className="font-normal text-[#94A3B8]">
                            • {rev.date}
                          </span>
                        </span>
                        <div className="flex text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="h-3 w-3 fill-amber-400 text-amber-400"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#334155] leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        บริการ: {rev.serviceUsed}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sidebar: Basket + Interactive Map + Contact & Guarantee */}
            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24 mt-6 lg:mt-0">
              {/* Desktop Basket Card */}
              <div className="hidden lg:block rounded-3xl border border-[#E6EDF5] bg-white p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-[#1677FF]" />
                    <h3 className="text-sm font-bold text-[#111827]">
                      ตะกร้าจากร้านนี้
                    </h3>
                  </div>
                  <span className="text-xs text-[#64748B]">
                    {totalCount} รายการ
                  </span>
                </div>

                {thisShopItems.length === 0 ? (
                  <p className="py-5 text-center text-xs text-[#94A3B8]">
                    เลือกรายการซักด้านซ้ายเพื่อเริ่มสั่งซักกับร้าน {shop.name}
                  </p>
                ) : (
                  <>
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {thisShopItems.map(({ service, quantity }) => (
                        <div
                          key={service.id}
                          className="flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#111827] truncate">
                              {service.name}
                            </p>
                            <p className="text-[#64748B]">
                              ฿{service.price} × {quantity} {service.unit}
                            </p>
                          </div>
                          <span className="font-bold text-[#111827] shrink-0">
                            ฿{(service.price * quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-[#F1F5F9] pt-3 space-y-1">
                      <div className="flex justify-between text-sm font-bold text-[#111827]">
                        <span>ยอดรวมเบื้องต้น</span>
                        <span className="text-[#1677FF]">
                          ฿{subtotal.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#10B981]">
                        {subtotal >= shop.freeDeliveryMin
                          ? "✓ ครบเงื่อนไขรับ-ส่งฟรีของร้านนี้แล้ว"
                          : `เพิ่มอีก ฿${(shop.freeDeliveryMin - subtotal).toLocaleString()} เพื่อรับสิทธิ์ส่งฟรี`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="w-full rounded-full bg-[#1677FF] py-2.5 text-sm font-semibold text-white hover:bg-[#0958D9] transition-colors cursor-pointer"
                    >
                      นัดเวลารับผ้า & ชำระเงิน
                    </button>
                  </>
                )}
              </div>

              {/* Shop Map & Location Card */}
              <div className="overflow-hidden rounded-3xl border border-[#E6EDF5] bg-white shadow-xs">
                <div className="flex items-center justify-between px-5 pt-4 pb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#1677FF]" />
                    <h3 className="text-sm font-bold text-[#111827]">
                      แผนที่และตำแหน่งร้าน
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#EDF5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1677FF]">
                    {shop.distanceKm} กม.
                  </span>
                </div>

                <div className="relative h-48 w-full bg-[#E8F1FA] border-y border-[#E6EDF5]">
                  <iframe
                    title={`แผนที่ร้าน ${shop.name}`}
                    src={`https://maps.google.com/maps?q=${shop.lat},${shop.lng}&z=16&output=embed`}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                <div className="p-4 space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#111827] leading-relaxed">
                      {shop.address}
                    </p>
                    <p className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                      <Navigation className="h-3 w-3 text-[#1677FF] shrink-0" />
                      <span>{shop.landmark}</span>
                    </p>
                  </div>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${shop.lat},${shop.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCE6F2] bg-[#F8FBFF] py-2 text-xs font-semibold text-[#0958D9] hover:bg-[#EDF5FF] transition-colors"
                  >
                    <span>เปิดนำทางใน Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Contact & Opening Hours Card */}
              <div className="rounded-3xl border border-[#E6EDF5] bg-white p-5 shadow-xs space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#111827]">
                    ข้อมูลร้าน & ช่องทางติดต่อ
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    เปิดให้บริการ
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-[#475569]">
                    <span className="inline-flex items-center gap-2 text-[#64748B]">
                      <Clock className="h-3.5 w-3.5 text-[#1677FF]" />
                      เวลาเปิด-ปิด
                    </span>
                    <span className="font-semibold text-[#111827]">
                      ทุกวัน {shop.openHours}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#475569]">
                    <span className="inline-flex items-center gap-2 text-[#64748B]">
                      <Phone className="h-3.5 w-3.5 text-[#1677FF]" />
                      เบอร์โทรร้าน
                    </span>
                    <a
                      href={`tel:${shop.phone}`}
                      className="font-semibold text-[#1677FF] hover:underline"
                    >
                      {shop.phone}
                    </a>
                  </div>

                  <div className="flex items-center justify-between text-[#475569]">
                    <span className="inline-flex items-center gap-2 text-[#64748B]">
                      <MessageCircle className="h-3.5 w-3.5 text-[#1677FF]" />
                      LINE ร้านค้า
                    </span>
                    <span className="font-semibold text-[#111827]">
                      {shop.lineId}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#475569]">
                    <span className="inline-flex items-center gap-2 text-[#64748B]">
                      <Truck className="h-3.5 w-3.5 text-[#1677FF]" />
                      ค่ารับ-ส่งปกติ
                    </span>
                    <span className="font-semibold text-[#111827]">
                      ฿{shop.deliveryFee} (ฟรีเมื่อครบ ฿{shop.freeDeliveryMin})
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-2xl bg-[#F4F8FD] p-3 text-[11px] text-[#334155]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#1677FF] mt-0.5" />
                  <span>
                    <strong>รับประกันการดูแลผ้า:</strong> ตรวจนับจำนวนชิ้นก่อนซักทุกครั้ง
                    และคุ้มครองความเสียหายสูงสุด ฿5,000
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Fullscreen Photo Lightbox */}
      {isLightboxOpen && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsLightboxOpen(false);
            }}
            aria-label="ปิดหน้าต่างรูปภาพ"
            className="fixed right-5 top-5 z-[110] inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#111827] shadow-lg hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>ปิด</span>
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex items-center justify-center"
          >
            <button
              type="button"
              onClick={goPrevPhoto}
              aria-label="รูปก่อนหน้า"
              className="absolute left-2 sm:-left-12 flex h-10 w-10 items-center justify-center rounded-full bg-white/18 text-white hover:bg-white/30 cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <img
              src={currentPhoto.url}
              alt={currentPhoto.caption}
              className="max-h-[72vh] w-auto rounded-2xl object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={goNextPhoto}
              aria-label="รูปถัดไป"
              className="absolute right-2 sm:-right-12 flex h-10 w-10 items-center justify-center rounded-full bg-white/18 text-white hover:bg-white/30 cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          <p
            onClick={(e) => e.stopPropagation()}
            className="mt-4 text-sm font-medium text-white text-center"
          >
            {currentPhoto.caption}{" "}
            <span className="text-white/60 ml-2">
              ({activePhotoIdx + 1} / {photos.length})
            </span>
          </p>

          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 flex gap-2 overflow-x-auto max-w-full pb-1"
          >
            {photos.map((photo, idx) => (
              <button
                key={`lb-${photo.url}-${idx}`}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg transition-all cursor-pointer ${
                  idx === activePhotoIdx
                    ? "ring-2 ring-[#38BDF8] opacity-100"
                    : "opacity-50 hover:opacity-90"
                }`}
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
