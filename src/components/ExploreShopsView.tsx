"use client";

import { useState } from "react";
import {
  Clock,
  Heart,
  Search,
  SlidersHorizontal,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { CATEGORY_FILTERS } from "@/lib/mock-data";
import { LaundryShop, SavedAddress, ServiceCategory } from "@/lib/types";
import PromoBannerCarousel from "./PromoBannerCarousel";
import AddressDropdown from "./AddressDropdown";

interface ExploreShopsViewProps {
  shops: LaundryShop[];
  addresses: SavedAddress[];
  onSelectAddress: (id: string) => void;
  favoriteShopIds: string[];
  onToggleFavorite: (shopId: string) => void;
  onSelectShop: (shopId: string) => void;
  onApplyCoupon: (code: string) => void;
  onGoToProfile: () => void;
}

type SortMode = "distance" | "popular" | "rating" | "price";

export default function ExploreShopsView({
  shops,
  addresses,
  onSelectAddress,
  favoriteShopIds,
  onToggleFavorite,
  onSelectShop,
  onApplyCoupon,
  onGoToProfile,
}: ExploreShopsViewProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expressOnly, setExpressOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>("distance");

  const filteredShops = shops
    .filter((shop) => {
      const matchesCat =
        selectedCategory === "all" || shop.categories.includes(selectedCategory);
      const matchesExpress = !expressOnly || shop.expressAvailable;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.neighborhood.toLowerCase().includes(q) ||
        shop.tagline.toLowerCase().includes(q) ||
        shop.services.some((s) => s.name.toLowerCase().includes(q));
      return matchesCat && matchesExpress && matchesQuery;
    })
    .sort((a, b) => {
      if (sortBy === "distance") return a.distanceKm - b.distanceKm;
      if (sortBy === "popular") return b.usageCount - a.usageCount;
      if (sortBy === "rating")
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      return a.startingPrice - b.startingPrice;
    });

  const nearbyFeatured = [...shops]
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 4);

  return (
    <div className="animate-fade pb-8">
      {/* Mobile Sticky Blue Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#1677FF] px-4 pt-3.5 pb-4 text-white shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <AddressDropdown
            addresses={addresses}
            onSelectAddress={onSelectAddress}
            onManageAddresses={onGoToProfile}
            variant="mobile"
          />
          <span className="text-xs font-semibold bg-white/15 px-2.5 py-1 rounded-full shrink-0">
            ซักใกล้บ้าน
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C9BB0]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาร้านซักรีด, สูท, ผ้านวม, รองเท้า..."
            className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#94A3B8] shadow-2xs focus:outline-none"
          />
        </div>
      </header>

      {/* Main Responsive Container */}
      <div className="mx-auto max-w-6xl md:px-6 md:pt-7 space-y-5 md:space-y-7">
        {/* Desktop Search & Intro Header */}
        <section className="hidden md:flex items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] tracking-tight">
              เลือกร้านซักอบรีดใกล้บ้านคุณ
            </h1>
            <p className="text-sm text-[#64748B]">
              ดูรูปร้านจริง เปรียบเทียบราคาและรีวิว นัดไรเดอร์เข้ารับ-ส่งถึงหน้าบ้าน
            </p>
          </div>

          <div className="relative w-96 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อร้าน, ย่าน, สูท, ผ้านวม, รองเท้า..."
              className="w-full rounded-xl border border-[#DCE6F2] bg-white py-2.5 pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1677FF] focus:outline-none"
            />
          </div>
        </section>

        {/* Auto-Sliding Promo Ad Banner */}
        <div className="px-4 pt-4 md:px-0 md:pt-0">
          <PromoBannerCarousel
            onApplyCoupon={onApplyCoupon}
            onSelectShop={onSelectShop}
          />
        </div>

        {/* Filter Bar (Horizontal scroll on mobile, full row with sort on desktop) */}
        <section className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2 overflow-x-auto px-4 md:px-0 no-scrollbar">
            {CATEGORY_FILTERS.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1677FF] text-white shadow-xs"
                      : "border border-[#DCE6F2] bg-white text-[#475569] hover:border-[#93C5FD] hover:text-[#1677FF]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setExpressOnly((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                expressOnly
                  ? "border-[#1677FF] bg-[#EDF5FF] text-[#1677FF]"
                  : "border-[#DCE6F2] bg-white text-[#64748B]"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              บริการด่วน 6 ชม.
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white px-3 py-1.5 text-xs text-[#64748B]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="bg-transparent font-semibold text-[#111827] focus:outline-none cursor-pointer"
              >
                <option value="distance">ใกล้ฉันที่สุด</option>
                <option value="popular">ยอดใช้บริการสูงสุด</option>
                <option value="rating">คะแนนสูงสุด</option>
                <option value="price">ราคาเริ่มต้นต่ำสุด</option>
              </select>
            </div>
          </div>
        </section>

        {/* Mobile Featured Nearby Carousel */}
        {selectedCategory === "all" && !searchQuery.trim() && !expressOnly && (
          <section className="md:hidden space-y-3">
            <div className="flex items-center justify-between px-4">
              <h2 className="text-base font-bold text-[#111827]">
                ร้านใกล้คุณ & แนะนำ
              </h2>
              <span className="text-xs text-[#64748B]">เลื่อนดูร้าน →</span>
            </div>

            <div className="flex gap-3.5 overflow-x-auto px-4 pb-1 no-scrollbar snap-x snap-mandatory">
              {nearbyFeatured.map((shop) => {
                const isFav = favoriteShopIds.includes(shop.id);
                return (
                  <div
                    key={shop.id}
                    onClick={() => onSelectShop(shop.id)}
                    className="w-[248px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#E6EDF5] bg-white shadow-2xs active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="relative h-36 w-full bg-slate-100">
                      <img
                        src={shop.coverImage}
                        alt={shop.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-lg bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                        {shop.distanceKm} กม.
                      </span>
                      <button
                        type="button"
                        aria-label="ร้านโปรด"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(shop.id);
                        }}
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-2xs cursor-pointer"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            isFav
                              ? "fill-rose-500 text-rose-500"
                              : "text-[#64748B]"
                          }`}
                        />
                      </button>
                      {shop.expressAvailable && (
                        <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-0.5 rounded-md bg-[#1677FF] px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Zap className="h-2.5 w-2.5" /> ด่วน 6 ชม.
                        </span>
                      )}
                    </div>

                    <div className="p-3 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="text-sm font-bold text-[#111827] truncate">
                          {shop.name}
                        </h3>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#111827] shrink-0">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {shop.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {shop.neighborhood} • ใช้บริการ {shop.usageCount.toLocaleString()}+ ครั้ง
                      </p>
                      <div className="pt-1 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#1677FF]">
                          เริ่มต้น ฿{shop.startingPrice}/{shop.startingUnit}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          ส่งฟรี ฿{shop.freeDeliveryMin}+
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* All Shops: Mobile Vertical List + Desktop 3-Column Photo Grid */}
        <section className="space-y-3.5 px-4 md:px-0">
          <div className="flex items-center justify-between">
            <h2 className="text-base md:text-lg font-bold text-[#111827]">
              ร้านซักอบรีดในพื้นที่ ({filteredShops.length})
            </h2>
            <button
              type="button"
              onClick={() => setExpressOnly((v) => !v)}
              className={`md:hidden inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                expressOnly
                  ? "border-[#1677FF] bg-[#EDF5FF] text-[#1677FF]"
                  : "border-[#E2E8F0] bg-white text-[#64748B]"
              }`}
            >
              <Zap className="h-3 w-3" />
              ด่วน 6 ชม.
            </button>
          </div>

          {filteredShops.length === 0 ? (
            <div className="rounded-2xl border border-[#E6EDF5] bg-white p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#334155]">
                ไม่พบร้านที่ตรงกับคำค้นหา
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                  setExpressOnly(false);
                }}
                className="text-xs font-semibold text-[#1677FF] cursor-pointer"
              >
                แสดงร้านทั้งหมด
              </button>
            </div>
          ) : (
            <div className="grid gap-3 md:gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredShops.map((shop) => {
                const isFav = favoriteShopIds.includes(shop.id);
                return (
                  <article
                    key={shop.id}
                    onClick={() => onSelectShop(shop.id)}
                    className="group flex md:flex-col gap-3.5 md:gap-0 rounded-2xl border border-[#E6EDF5] bg-white p-3 md:p-0 overflow-hidden shadow-2xs hover:shadow-md hover:border-[#BFDBFE] active:scale-[0.99] transition-all cursor-pointer"
                  >
                    {/* Photo: Thumbnail on Mobile, Full 4:3 Showcase on Tablet/Desktop */}
                    <div className="relative h-24 w-24 md:h-auto md:w-full md:aspect-[4/3] shrink-0 overflow-hidden rounded-xl md:rounded-none bg-slate-100">
                      <img
                        src={shop.coverImage}
                        alt={shop.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="hidden md:inline-block absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                        {shop.distanceKm} กม.
                      </span>
                      {shop.expressAvailable && (
                        <span className="absolute bottom-1 left-1 md:bottom-3 md:left-3 inline-flex items-center gap-0.5 rounded md:rounded-full bg-[#1677FF]/95 px-1.5 py-0.5 md:px-2.5 md:py-1 text-[9px] md:text-[11px] font-semibold text-white">
                          <Zap className="hidden md:inline h-3 w-3" />
                          ด่วนได้
                        </span>
                      )}
                      <button
                        type="button"
                        aria-label="ร้านโปรด"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(shop.id);
                        }}
                        className="hidden md:flex absolute right-3 top-3 h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-xs hover:scale-105 transition-transform cursor-pointer"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isFav
                              ? "fill-rose-500 text-rose-500"
                              : "text-[#64748B]"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Shop Info */}
                    <div className="flex flex-1 flex-col justify-between min-w-0 py-0.5 md:p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm md:text-base font-bold text-[#111827] truncate group-hover:text-[#1677FF] transition-colors">
                            {shop.name}
                          </h3>
                          <button
                            type="button"
                            aria-label="ร้านโปรด"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(shop.id);
                            }}
                            className="md:hidden shrink-0 p-0.5 cursor-pointer"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                isFav
                                  ? "fill-rose-500 text-rose-500"
                                  : "text-[#CBD5E1]"
                              }`}
                            />
                          </button>
                          <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-[#111827] shrink-0 pt-0.5">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {shop.rating.toFixed(1)}
                            <span className="font-normal text-[#94A3B8]">
                              ({shop.reviewCount})
                            </span>
                          </span>
                        </div>

                        <div className="mt-0.5 md:mt-1 flex items-center gap-1.5 text-[11px] md:text-xs text-[#64748B]">
                          <span className="md:hidden inline-flex items-center gap-0.5 font-semibold text-[#111827]">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {shop.rating.toFixed(1)}
                          </span>
                          <span className="md:hidden">({shop.reviewCount})</span>
                          <span className="md:hidden">•</span>
                          <span className="truncate">{shop.neighborhood}</span>
                          <span>•</span>
                          <span className="shrink-0 md:hidden">
                            {shop.distanceKm} กม.
                          </span>
                          <span className="hidden md:inline shrink-0">
                            {shop.openHours}
                          </span>
                        </div>

                        <p className="mt-1 md:mt-2 text-[11px] md:text-xs text-[#64748B] line-clamp-1 md:line-clamp-2 leading-relaxed">
                          {shop.tagline}
                        </p>

                        <div className="mt-1.5 md:mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#F1F6FC] px-2 py-0.5 text-[10px] md:text-[11px] font-semibold text-[#0958D9]">
                          <Users className="h-3 w-3 shrink-0" />
                          <span>
                            ใช้บริการแล้ว {shop.usageCount.toLocaleString()}+ ครั้ง
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 md:mt-3.5 md:border-t md:border-[#F1F5F9] md:pt-3 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#1677FF] md:text-sm">
                          เริ่มต้น ฿{shop.startingPrice}
                          <span className="font-normal text-[#64748B] text-xs">
                            /{shop.startingUnit}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                          <Clock className="h-3 w-3" />
                          {shop.turnaroundText}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
