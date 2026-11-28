"use client";

import { useState } from "react";
import {
  Check,
  Clock,
  FastForward,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Star,
  Truck,
} from "lucide-react";
import { ORDER_STEPS_META } from "@/lib/mock-data";
import { Order } from "@/lib/types";

interface TrackingViewProps {
  orders: Order[];
  onAdvanceOrderStatus: (orderId: string) => void;
  onReorder: (order: Order) => void;
  onRateOrder: (orderId: string, rating: number, comment: string) => void;
  onExploreShops: () => void;
}

export default function TrackingView({
  orders,
  onAdvanceOrderStatus,
  onReorder,
  onRateOrder,
  onExploreShops,
}: TrackingViewProps) {
  const [subTab, setSubTab] = useState<"active" | "history">("active");
  const [ratingDrafts, setRatingDrafts] = useState<
    Record<string, { stars: number; comment: string }>
  >({});

  const activeOrders = orders.filter((o) => o.status !== "completed");
  const pastOrders = orders.filter((o) => o.status === "completed");

  return (
    <div className="animate-fade pb-8">
      {/* Mobile Sticky Top Header */}
      <header className="md:hidden sticky top-0 z-30 border-b border-[#E6EDF5] bg-white px-4 pt-4 pb-3 space-y-3">
        <h1 className="text-lg font-bold text-[#111827]">ออเดอร์ของฉัน</h1>
        <div className="grid grid-cols-2 rounded-xl bg-[#F1F5F9] p-1">
          <button
            type="button"
            onClick={() => setSubTab("active")}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              subTab === "active"
                ? "bg-white text-[#1677FF] shadow-2xs"
                : "text-[#64748B]"
            }`}
          >
            กำลังดำเนินการ ({activeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("history")}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              subTab === "history"
                ? "bg-white text-[#1677FF] shadow-2xs"
                : "text-[#64748B]"
            }`}
          >
            ประวัติย้อนหลัง ({pastOrders.length})
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 md:px-6 pt-4 md:pt-8 space-y-5">
        {/* Desktop Header */}
        <div className="hidden md:flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">ออเดอร์ของฉัน</h1>
            <p className="text-sm text-[#64748B] mt-0.5">
              ติดตามสถานะการซัก อบ รีด และข้อมูลไรเดอร์แบบเรียลไทม์
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-[#E9F0F8] p-1">
            <button
              type="button"
              onClick={() => setSubTab("active")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                subTab === "active"
                  ? "bg-white text-[#1677FF] shadow-2xs"
                  : "text-[#64748B]"
              }`}
            >
              กำลังดำเนินการ ({activeOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab("history")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                subTab === "history"
                  ? "bg-white text-[#1677FF] shadow-2xs"
                  : "text-[#64748B]"
              }`}
            >
              ประวัติย้อนหลัง ({pastOrders.length})
            </button>
          </div>
        </div>
        {subTab === "active" && (
          <>
            {activeOrders.length === 0 ? (
              <div className="rounded-2xl border border-[#E6EDF5] bg-white p-10 text-center space-y-3">
                <Package className="mx-auto h-10 w-10 text-[#CBD5E1]" />
                <p className="text-sm font-bold text-[#111827]">
                  ไม่มีออเดอร์ที่กำลังซัก
                </p>
                <p className="text-xs text-[#64748B]">
                  เลือกร้านซักรีดใกล้บ้านเพื่อส่งซักได้เลย
                </p>
                <button
                  type="button"
                  onClick={onExploreShops}
                  className="rounded-full bg-[#1677FF] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  เลือกร้านซักรีด
                </button>
              </div>
            ) : (
              activeOrders.map((order) => {
                const currentIdx = ORDER_STEPS_META.findIndex(
                  (s) => s.key === order.status
                );
                const currentMeta =
                  ORDER_STEPS_META[currentIdx] ?? ORDER_STEPS_META[0];
                const progressPct = Math.round(
                  ((currentIdx + 1) / ORDER_STEPS_META.length) * 100
                );

                return (
                  <div
                    key={order.id}
                    className="overflow-hidden rounded-2xl border border-[#E6EDF5] bg-white shadow-2xs"
                  >
                    {/* Shop Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] p-3.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={order.shopImage}
                          alt={order.shopName}
                          className="h-10 w-10 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <h2 className="text-sm font-bold text-[#111827] truncate">
                            {order.shopName}
                          </h2>
                          <p className="text-[11px] text-[#64748B]">
                            #{order.id} • {order.shopNeighborhood}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#EDF5FF] px-2.5 py-1 text-[11px] font-bold text-[#1677FF]">
                        {progressPct}%
                      </span>
                    </div>

                    {/* Progress & Current Step */}
                    <div className="p-3.5 space-y-3.5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[#0958D9]">
                            {currentMeta.label}
                          </p>
                          <button
                            type="button"
                            onClick={() => onAdvanceOrderStatus(order.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#EDF5FF] px-2.5 py-1 text-[11px] font-semibold text-[#1677FF] active:scale-95 cursor-pointer"
                          >
                            <FastForward className="h-3 w-3" />
                            จำลองขั้นถัดไป
                          </button>
                        </div>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {currentMeta.desc}
                        </p>
                      </div>

                      {/* Segmented Step Dots */}
                      <div className="grid grid-cols-7 gap-1">
                        {ORDER_STEPS_META.map((step, idx) => {
                          const done = idx <= currentIdx;
                          return (
                            <div key={step.key} className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full transition-colors ${
                                  done ? "bg-[#1677FF]" : "bg-[#E2E8F0]"
                                }`}
                              />
                              <p
                                className={`text-[9px] text-center truncate ${
                                  idx === currentIdx
                                    ? "font-bold text-[#1677FF]"
                                    : done
                                    ? "text-[#475569]"
                                    : "text-[#94A3B8]"
                                }`}
                              >
                                {step.shortLabel}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Delivery Estimate */}
                      <div className="flex items-center gap-1.5 rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs text-[#334155]">
                        <Clock className="h-3.5 w-3.5 text-[#1677FF] shrink-0" />
                        <span>คาดว่าส่งคืน: {order.deliveryEstimate}</span>
                      </div>

                      {/* Items Summary */}
                      <div className="space-y-1.5 border-t border-[#F1F5F9] pt-3 text-xs">
                        {order.items.map((item) => (
                          <div
                            key={`${order.id}-${item.serviceId}`}
                            className="flex justify-between text-[#475569]"
                          >
                            <span className="truncate pr-2">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="font-semibold text-[#111827] shrink-0">
                              ฿{(item.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}
                        <div className="flex justify-between pt-1.5 border-t border-dashed border-[#E2E8F0] font-bold text-[#111827]">
                          <span>ยอดสุทธิ ({order.paymentMethod})</span>
                          <span className="text-[#1677FF]">
                            ฿{order.total.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Rider & Address */}
                      {order.rider && (
                        <div className="flex items-center justify-between rounded-xl border border-[#E6EDF5] p-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDF5FF] text-[#1677FF]">
                              <Truck className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#111827] truncate">
                                {order.rider.name} ★ {order.rider.rating}
                              </p>
                              <p className="text-[11px] text-[#64748B] truncate">
                                {order.rider.plate} • {order.addressLabel}
                              </p>
                            </div>
                          </div>
                          <a
                            href={`tel:${order.rider.phone}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1677FF] text-white"
                            aria-label="โทรหาไรเดอร์"
                          >
                            <Phone className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {subTab === "history" && (
          <div className="space-y-3.5">
            {pastOrders.map((order) => {
              const draft = ratingDrafts[order.id] ?? { stars: 0, comment: "" };
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#E6EDF5] bg-white p-3.5 space-y-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={order.shopImage}
                        alt={order.shopName}
                        className="h-10 w-10 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#111827] truncate">
                          {order.shopName}
                        </h3>
                        <p className="text-[11px] text-[#64748B]">
                          {order.createdAt}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#111827] shrink-0">
                      ฿{order.total.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] text-[#475569]">
                    {order.items.map((item) => (
                      <span
                        key={`${order.id}-${item.serviceId}`}
                        className="rounded-lg bg-[#F8FAFC] px-2 py-1"
                      >
                        {item.name} × {item.quantity}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#10B981] font-semibold">
                      <Check className="h-3.5 w-3.5" /> จัดส่งสำเร็จ
                    </span>
                    <button
                      type="button"
                      onClick={() => onReorder(order)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#EDF5FF] px-3 py-1.5 text-xs font-semibold text-[#1677FF] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      สั่งซ้ำร้านนี้
                    </button>
                  </div>

                  {order.rating ? (
                    <div className="rounded-xl bg-[#F8FAFC] p-2.5 text-xs space-y-1">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < (order.rating ?? 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                      {order.reviewComment && (
                        <p className="text-[#475569]">
                          &ldquo;{order.reviewComment}&rdquo;
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#F8FAFC] p-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#475569]">
                          ให้คะแนนร้านนี้ (+20 แต้ม)
                        </span>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() =>
                                setRatingDrafts((prev) => ({
                                  ...prev,
                                  [order.id]: { ...draft, stars: s },
                                }))
                              }
                              className="p-0.5 cursor-pointer"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  s <= draft.stars
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-300"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      {draft.stars > 0 && (
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={draft.comment}
                            onChange={(e) =>
                              setRatingDrafts((prev) => ({
                                ...prev,
                                [order.id]: { ...draft, comment: e.target.value },
                              }))
                            }
                            placeholder="เขียนรีวิวสั้นๆ..."
                            className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs focus:border-[#1677FF] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onRateOrder(
                                order.id,
                                draft.stars,
                                draft.comment.trim()
                              )
                            }
                            className="rounded-lg bg-[#1677FF] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            ส่ง
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="hidden">
                    <MapPin />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
