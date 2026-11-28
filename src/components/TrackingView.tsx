"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  FastForward,
  MessageCircle,
  Package,
  Phone,
  ReceiptText,
  RotateCcw,
  Star,
  Truck,
} from "lucide-react";
import { ORDER_STEPS_META } from "@/lib/mock-data";
import { Order } from "@/lib/types";
import RiderChatDrawer, { ChatMessage } from "./RiderChatDrawer";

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
  const [expandedReceipts, setExpandedReceipts] = useState<string[]>([]);
  const [chatOrderId, setChatOrderId] = useState<string | null>(null);
  const [chatInitialCall, setChatInitialCall] = useState(false);
  const [chatMap, setChatMap] = useState<Record<string, ChatMessage[]>>({
    "SK-2026-0842": [
      {
        id: "m-init-1",
        sender: "rider",
        text: "สวัสดีครับคุณณัฐพล ผมสมชายครับ ตอนนี้ผ้ากำลังรีดไอน้ำอยู่ที่ร้านบ้านผ้าหอม เสร็จแล้วจะรีบนำไปส่งตามรอบ 17:00 - 19:00 น. นะครับ",
        time: "00:36",
      },
    ],
  });

  const activeOrders = orders.filter((o) => o.status !== "completed");
  const pastOrders = orders.filter((o) => o.status === "completed");

  const getOrderMessages = (order: Order): ChatMessage[] => {
    if (chatMap[order.id]) return chatMap[order.id];
    return [
      {
        id: `init-${order.id}`,
        sender: "rider",
        text: `สวัสดีครับคุณณัฐพล ผม${order.rider?.name ?? "ไรเดอร์"} รับดูแลการจัดส่งออเดอร์ #${order.id} จากร้าน ${order.shopName} ครับ มีอะไรเพิ่มเติมทักแชทหรือกดโทรหาผมได้เลยนะครับ`,
        time: "เมื่อสักครู่",
      },
    ];
  };

  const handleSendRiderMessage = (orderId: string, text: string) => {
    const order = orders.find((o) => o.id === orderId);
    const nowTime = new Date().toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "customer",
      text,
      time: nowTime,
    };

    setChatMap((prev) => {
      const existing =
        prev[orderId] ?? (order ? getOrderMessages(order) : []);
      return { ...prev, [orderId]: [...existing, userMsg] };
    });

    // Context-aware rider reply simulation
    let replyText =
      "รับทราบครับคุณลูกค้า เดี๋ยวผมดูแลให้เรียบร้อยเลยครับ";
    if (text.includes("นิติ")) {
      replyText =
        "ได้เลยครับ เดี๋ยวผมนำไปฝากไว้ที่เคาน์เตอร์นิติบุคคลแล้วถ่ายรูปแจ้งในแชทนะครับ";
    } else if (text.includes("โทร")) {
      replyText = "รับทราบครับ ถึงหน้าอาคารแล้วผมจะรีบโทรแจ้งทันทีครับ";
    } else if (text.includes("ล็อบบี้") || text.includes("ลงไปรับ")) {
      replyText = "โอเคครับ ผมรออยู่ตรงจุด Drop-off หน้าล็อบบี้นะครับ";
    } else if (text.includes("เลื่อน") || text.includes("นาที")) {
      replyText = "ไม่มีปัญหาครับ สะดวกตอนไหนทักบอกได้เลยครับผม";
    }

    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });
      setChatMap((prev) => {
        const current = prev[orderId] ?? [];
        return {
          ...prev,
          [orderId]: [
            ...current,
            {
              id: `r-${Date.now()}`,
              sender: "rider",
              text: replyText,
              time: replyTime,
            },
          ],
        };
      });
    }, 850);
  };

  const activeChatOrder = orders.find((o) => o.id === chatOrderId);

  return (
    <div className="pb-8">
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

                      {/* Rider & Address + Chat & Call Actions (Unlocked only after rider accepts) */}
                      {order.status === "confirmed" ? (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E2E8F0] text-[#64748B]">
                              <Truck className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#334155]">
                                กำลังรอไรเดอร์รับงาน...
                              </p>
                              <p className="text-[11px] text-[#64748B]">
                                สามารถแชทและโทรหาไรเดอร์ได้เมื่อไรเดอร์รับงานแล้ว
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              disabled
                              className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#94A3B8] cursor-not-allowed"
                              title="รอไรเดอร์รับงานก่อนจึงจะแชทได้"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>แชท</span>
                            </button>
                            <button
                              type="button"
                              disabled
                              className="inline-flex items-center gap-1 rounded-full bg-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-white cursor-not-allowed"
                              title="รอไรเดอร์รับงานก่อนจึงจะโทรได้"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>โทร</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        order.rider && (
                          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6EDF5] bg-[#FAFCFF] p-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDF5FF] text-[#1677FF]">
                                <Truck className="h-4 w-4" />
                                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#111827] truncate">
                                  {order.rider.name}{" "}
                                  <span className="font-semibold text-amber-500">
                                    ★ {order.rider.rating}
                                  </span>
                                </p>
                                <p className="text-[11px] text-[#64748B] truncate">
                                  {order.rider.plate} • {order.addressLabel}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setChatInitialCall(false);
                                  setChatOrderId(order.id);
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-white px-3 py-1.5 text-xs font-semibold text-[#1677FF] hover:bg-[#EDF5FF] active:scale-95 transition-all cursor-pointer"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>แชท</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setChatInitialCall(true);
                                  setChatOrderId(order.id);
                                }}
                                className="inline-flex items-center gap-1 rounded-full bg-[#1677FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0958D9] active:scale-95 transition-all cursor-pointer"
                                aria-label="โทรหาไรเดอร์"
                              >
                                <Phone className="h-3.5 w-3.5" />
                                <span>โทร</span>
                              </button>
                            </div>
                          </div>
                        )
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
              const isReceiptOpen = expandedReceipts.includes(order.id);
              const toggleReceipt = () => {
                setExpandedReceipts((prev) =>
                  prev.includes(order.id)
                    ? prev.filter((id) => id !== order.id)
                    : [...prev, order.id]
                );
              };
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#E6EDF5] bg-white p-3.5 sm:p-4 space-y-3 shadow-2xs"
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
                          #{order.id} • {order.createdAt}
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

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#10B981] font-semibold">
                      <Check className="h-3.5 w-3.5" /> จัดส่งสำเร็จ
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={toggleReceipt}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DCE6F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#93C5FD] hover:text-[#1677FF] transition-colors cursor-pointer"
                      >
                        <ReceiptText className="h-3.5 w-3.5 text-[#1677FF]" />
                        <span>
                          {isReceiptOpen
                            ? "ซ่อนรายละเอียด"
                            : "รายละเอียดการชำระเงิน"}
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            isReceiptOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onReorder(order)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#EDF5FF] px-3 py-1.5 text-xs font-semibold text-[#1677FF] hover:bg-[#DCEBFF] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        สั่งซ้ำร้านนี้
                      </button>
                    </div>
                  </div>

                  {/* Expandable Payment Receipt Details */}
                  {isReceiptOpen && (
                    <div className="rounded-xl border border-[#DCE6F2] bg-[#F8FBFF] p-3.5 space-y-2.5 text-xs animate-fade">
                      <div className="flex items-center justify-between border-b border-[#E6EDF5] pb-2">
                        <span className="font-bold text-[#111827] flex items-center gap-1.5">
                          <ReceiptText className="h-3.5 w-3.5 text-[#1677FF]" />
                          ใบสรุปรายการชำระเงิน
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0958D9] border border-[#DCE6F2]">
                          {order.paymentMethod}
                        </span>
                      </div>

                      {/* Items */}
                      <div className="space-y-1.5">
                        {order.items.map((item) => (
                          <div
                            key={`rcpt-${order.id}-${item.serviceId}`}
                            className="flex items-start justify-between gap-2 text-[#334155]"
                          >
                            <span className="min-w-0 flex-1">
                              {item.name}{" "}
                              <span className="text-[#94A3B8]">
                                × {item.quantity} {item.unit}
                              </span>
                            </span>
                            <span className="shrink-0 font-medium text-[#111827]">
                              ฿{(item.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}

                        {order.careFee > 0 && (
                          <div className="flex justify-between text-[#64748B]">
                            <span>ตัวเลือกดูแลผ้าเพิ่มเติม</span>
                            <span>+฿{order.careFee.toLocaleString()}</span>
                          </div>
                        )}
                        {order.expressFee > 0 && (
                          <div className="flex justify-between text-[#0958D9]">
                            <span>บริการซักด่วนพิเศษ</span>
                            <span>+฿{order.expressFee.toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      {/* Care & Address Info */}
                      <div className="rounded-lg bg-white/80 p-2 text-[11px] text-[#64748B] space-y-0.5 border border-[#E6EDF5]">
                        <p>
                          การดูแล: {order.detergent} • {order.scent} •{" "}
                          {order.finishing}
                        </p>
                        <p>
                          ที่อยู่จัดส่ง: {order.addressLabel} ({order.addressDetail})
                        </p>
                      </div>

                      {/* Fees, Discount & Total */}
                      <div className="space-y-1 border-t border-dashed border-[#CBD5E1] pt-2">
                        <div className="flex justify-between text-[#64748B]">
                          <span>ค่าบริการรวม</span>
                          <span className="text-[#111827]">
                            ฿
                            {(
                              order.subtotal +
                              order.careFee +
                              order.expressFee
                            ).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#64748B]">
                          <span>ค่ารับ-ส่งถึงบ้าน</span>
                          <span
                            className={
                              order.deliveryFee === 0
                                ? "font-semibold text-[#10B981]"
                                : "text-[#111827]"
                            }
                          >
                            {order.deliveryFee === 0
                              ? "ฟรี"
                              : `฿${order.deliveryFee.toLocaleString()}`}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#64748B]">
                          <span>
                            ส่วนลด
                            {order.promoCode && (
                              <span className="ml-1 font-mono text-[10px] text-[#10B981]">
                                ({order.promoCode})
                              </span>
                            )}
                          </span>
                          <span
                            className={
                              order.discount > 0
                                ? "font-semibold text-[#10B981]"
                                : "text-[#94A3B8]"
                            }
                          >
                            {order.discount > 0
                              ? `-฿${order.discount.toLocaleString()}`
                              : "฿0"}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-[#DCE6F2] pt-2 text-sm font-bold text-[#111827]">
                          <span>รวมชำระทั้งหมด</span>
                          <span className="text-[#1677FF]">
                            ฿{order.total.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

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

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rider Chat & Call Drawer */}
      {activeChatOrder && (
        <RiderChatDrawer
          key={`${activeChatOrder.id}-${chatInitialCall ? "call" : "chat"}`}
          order={activeChatOrder}
          initialCallMode={chatInitialCall}
          messages={getOrderMessages(activeChatOrder)}
          onSendMessage={handleSendRiderMessage}
          onClose={() => setChatOrderId(null)}
        />
      )}
    </div>
  );
}
