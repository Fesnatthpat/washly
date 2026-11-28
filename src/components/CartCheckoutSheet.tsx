"use client";

import { useState } from "react";
import {
  Calendar,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  Tag,
  X,
  Zap,
} from "lucide-react";
import {
  DETERGENT_OPTIONS,
  FINISHING_OPTIONS,
  PAYMENT_METHODS,
  PICKUP_TIME_SLOTS,
  PROMO_COUPONS,
  SCENT_OPTIONS,
} from "@/lib/mock-data";
import {
  CartItem,
  LaundryShop,
  Order,
  SavedAddress,
  UserProfile,
} from "@/lib/types";

interface CartCheckoutSheetProps {
  isOpen: boolean;
  onClose: () => void;
  shop?: LaundryShop;
  cart: CartItem[];
  onUpdateQuantity: (shopId: string, serviceId: string, delta: number) => void;
  addresses: SavedAddress[];
  user: UserProfile;
  claimedCouponCodes: string[];
  appliedPromoCode: string;
  onPromoCodeChange: (code: string) => void;
  nextOrderId: string;
  onConfirmOrder: (newOrder: Order) => void;
}

const DATE_OPTIONS = [
  { id: "today", label: "วันนี้ (29 พ.ย.)" },
  { id: "tomorrow", label: "พรุ่งนี้ (30 พ.ย.)" },
  { id: "day2", label: "อังคาร (1 ธ.ค.)" },
];

export default function CartCheckoutSheet({
  isOpen,
  onClose,
  shop,
  cart,
  onUpdateQuantity,
  addresses,
  user,
  claimedCouponCodes,
  appliedPromoCode,
  onPromoCodeChange,
  nextOrderId,
  onConfirmOrder,
}: CartCheckoutSheetProps) {
  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddr?.id ?? ""
  );
  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0].label);
  const [selectedSlot, setSelectedSlot] = useState(PICKUP_TIME_SLOTS[3]);
  const [detergentId, setDetergentId] = useState(
    user.defaultPreferences.detergentId
  );
  const [scentId, setScentId] = useState(user.defaultPreferences.scentId);
  const [finishingId, setFinishingId] = useState(
    user.defaultPreferences.finishingId
  );
  const [isExpress, setIsExpress] = useState(false);
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);
  const [promoInput, setPromoInput] = useState(appliedPromoCode);

  if (!isOpen) return null;

  const detailedItems = shop
    ? cart
        .map((item) => {
          const service = shop.services.find((s) => s.id === item.serviceId);
          return service ? { ...item, service } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
    : [];

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.service.price * item.quantity,
    0
  );

  const detergentObj =
    DETERGENT_OPTIONS.find((d) => d.id === detergentId) ?? DETERGENT_OPTIONS[0];
  const scentObj =
    SCENT_OPTIONS.find((s) => s.id === scentId) ?? SCENT_OPTIONS[0];
  const finishingObj =
    FINISHING_OPTIONS.find((f) => f.id === finishingId) ?? FINISHING_OPTIONS[0];

  const careFee =
    detailedItems.length > 0
      ? detergentObj.price + scentObj.price + finishingObj.price
      : 0;
  const expressFee =
    shop?.expressAvailable && isExpress && detailedItems.length > 0 ? 80 : 0;
  const baseDeliveryFee =
    !shop || detailedItems.length === 0
      ? 0
      : subtotal >= shop.freeDeliveryMin
      ? 0
      : shop.deliveryFee;

  const shopCoupons = shop?.coupons ?? [];
  const availableCoupons = [...shopCoupons, ...PROMO_COUPONS];
  const claimedForThisShop = shopCoupons.filter((c) =>
    claimedCouponCodes.includes(c.code)
  );

  const activeCoupon = availableCoupons.find(
    (c) => c.code.toUpperCase() === appliedPromoCode.trim().toUpperCase()
  );

  let discount = 0;
  let deliveryFee = baseDeliveryFee;
  let couponMessage = "";

  if (appliedPromoCode.trim()) {
    if (!activeCoupon) {
      couponMessage = "ไม่พบโค้ดส่วนลดนี้";
    } else if (subtotal < activeCoupon.minSpend) {
      couponMessage = `ต้องมียอดขั้นต่ำ ฿${activeCoupon.minSpend}`;
    } else if (activeCoupon.type === "percent") {
      const raw = Math.round((subtotal * activeCoupon.value) / 100);
      discount = activeCoupon.maxDiscount
        ? Math.min(raw, activeCoupon.maxDiscount)
        : raw;
      couponMessage = `ลดแล้ว ฿${discount}`;
    } else if (activeCoupon.type === "fixed") {
      discount = activeCoupon.value;
      couponMessage = `ลดแล้ว ฿${discount}`;
    } else if (activeCoupon.type === "free_delivery") {
      deliveryFee = 0;
      couponMessage = "รับสิทธิ์ส่งฟรีแล้ว";
    }
  }

  const grandTotal = Math.max(
    0,
    subtotal + careFee + expressFee + deliveryFee - discount
  );

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? defaultAddr;

  const handleCheckout = () => {
    if (!shop || detailedItems.length === 0 || !activeAddress) return;
    const paymentLabel =
      PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label ??
      "PromptPay QR";

    const newOrder: Order = {
      id: nextOrderId,
      shopId: shop.id,
      shopName: shop.name,
      shopNeighborhood: shop.neighborhood,
      shopImage: shop.coverImage,
      createdAt: "29 พ.ย. 2569 • เมื่อสักครู่",
      status: "confirmed",
      items: detailedItems.map(({ service, quantity }) => ({
        serviceId: service.id,
        name: service.name,
        quantity,
        unit: service.unit,
        price: service.price,
      })),
      subtotal,
      deliveryFee,
      expressFee,
      careFee,
      discount,
      total: grandTotal,
      promoCode: activeCoupon && discount > 0 ? activeCoupon.code : undefined,
      isExpress: Boolean(shop.expressAvailable && isExpress),
      pickupSlot: `${selectedDate} • ${selectedSlot}`,
      deliveryEstimate:
        shop.expressAvailable && isExpress
          ? `${selectedDate} • ภายใน 6-8 ชม.`
          : "พรุ่งนี้ (30 พ.ย.) • 17:00 - 19:00",
      addressLabel: activeAddress.label,
      addressDetail: activeAddress.detail,
      detergent: detergentObj.label,
      scent: scentObj.label,
      finishing: finishingObj.label,
      note: note.trim() || undefined,
      paymentMethod: paymentLabel,
      rider: {
        name: "คุณธนากร สุขใจ",
        phone: "084-555-2319",
        plate: "กทม 2ขม 4412",
        rating: 4.9,
      },
      timeline: [{ step: "confirmed", time: "29 พ.ย. 01:30" }],
    };

    onConfirmOrder(newOrder);
    setNote("");
    setIsExpress(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center md:items-stretch md:justify-end bg-black/45 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex max-h-[92dvh] md:max-h-none md:h-full w-full md:max-w-lg flex-col rounded-t-3xl md:rounded-none bg-[#F4F7FB] shadow-2xl animate-sheet overflow-hidden">
        {/* Native Drag Handle (Mobile) & Header */}
        <div className="bg-white px-4 pt-2.5 md:pt-4 pb-3 border-b border-[#E6EDF5]">
          <div className="md:hidden mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#CBD5E1]" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {shop && (
                <img
                  src={shop.coverImage}
                  alt={shop.name}
                  className="h-9 w-9 rounded-xl object-cover shrink-0"
                />
              )}
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#111827] truncate">
                  {shop ? shop.name : "ตะกร้าผ้า"}
                </h2>
                <p className="text-[11px] text-[#64748B]">
                  ตรวจสอบรายการ & นัดรับผ้า
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิด"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4">
          {!shop || detailedItems.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#CBD5E1]" />
              <p className="text-sm font-semibold text-[#475569]">
                ตะกร้าผ้ายังว่างอยู่
              </p>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="rounded-2xl bg-white p-3.5 space-y-3 border border-[#E6EDF5]">
                <h3 className="text-xs font-bold text-[#64748B]">รายการผ้า</h3>
                {detailedItems.map(({ service, quantity }) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {service.name}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        ฿{service.price}/{service.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EDF5FF] p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(shop.id, service.id, -1)
                          }
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#111827] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-bold text-[#0958D9]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(shop.id, service.id, 1)
                          }
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1677FF] text-white cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="w-12 text-right text-xs font-bold text-[#111827]">
                        ฿{(service.price * quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Care Options */}
              <div className="rounded-2xl bg-white p-3.5 space-y-3 border border-[#E6EDF5]">
                <h3 className="text-xs font-bold text-[#64748B]">
                  ตัวเลือกการซัก & โน้ตถึงร้าน
                </h3>
                <select
                  value={detergentId}
                  onChange={(e) => setDetergentId(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
                >
                  {DETERGENT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      น้ำยา: {o.label} {o.price > 0 ? `(+฿${o.price})` : "(ฟรี)"}
                    </option>
                  ))}
                </select>
                <select
                  value={scentId}
                  onChange={(e) => setScentId(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
                >
                  {SCENT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      กลิ่น: {o.label} {o.price > 0 ? `(+฿${o.price})` : "(ฟรี)"}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  {FINISHING_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFinishingId(opt.id)}
                      className={`rounded-xl border p-2 text-left text-[11px] cursor-pointer ${
                        finishingId === opt.id
                          ? "border-[#1677FF] bg-[#EDF5FF] text-[#0958D9] font-semibold"
                          : "border-[#E2E8F0] text-[#475569]"
                      }`}
                    >
                      <div>{opt.label}</div>
                      <div className="opacity-70">
                        {opt.price > 0 ? `+฿${opt.price}` : "ฟรี"}
                      </div>
                    </button>
                  ))}
                </div>
                {shop.expressAvailable && (
                  <label className="flex items-center justify-between rounded-xl border border-[#BFDBFE] bg-[#EDF5FF] p-2.5 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-[#1677FF]" />
                      <div>
                        <p className="text-xs font-bold text-[#0958D9]">
                          ซักด่วน 6-8 ชม. (+฿80)
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={isExpress}
                      onChange={(e) => setIsExpress(e.target.checked)}
                      className="h-4 w-4 accent-[#1677FF]"
                    />
                  </label>
                )}
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="โน้ตถึงร้าน เช่น มีคราบกาแฟตรงปกเสื้อ..."
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
                />
              </div>

              {/* Address & Schedule */}
              <div className="rounded-2xl bg-white p-3.5 space-y-3 border border-[#E6EDF5] min-w-0 overflow-hidden">
                <h3 className="text-xs font-bold text-[#64748B] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#1677FF]" />
                  ที่อยู่ & เวลานัดรับผ้า
                </h3>
                <div className="flex flex-col gap-1.5 min-w-0">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`w-full min-w-0 overflow-hidden rounded-xl border p-2.5 text-left cursor-pointer ${
                        activeAddress?.id === addr.id
                          ? "border-[#1677FF] bg-[#EDF5FF]"
                          : "border-[#E2E8F0]"
                      }`}
                    >
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {addr.label}
                      </p>
                      <p className="text-[11px] text-[#64748B] line-clamp-2 break-words leading-relaxed mt-0.5">
                        {addr.detail}
                      </p>
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] text-[#64748B] flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> วันและช่วงเวลารับผ้า
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DATE_OPTIONS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDate(d.label)}
                        className={`rounded-lg border py-1.5 text-[11px] font-semibold cursor-pointer ${
                          selectedDate === d.label
                            ? "border-[#1677FF] bg-[#1677FF] text-white"
                            : "border-[#E2E8F0] text-[#475569]"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PICKUP_TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-lg border px-2 py-1 text-[11px] cursor-pointer ${
                          selectedSlot === slot
                            ? "border-[#1677FF] bg-[#EDF5FF] text-[#0958D9] font-semibold"
                            : "border-[#E2E8F0] text-[#475569]"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Promo & Payment */}
              <div className="rounded-2xl bg-white p-3.5 space-y-3 border border-[#E6EDF5]">
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-[#64748B] flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5 text-[#1677FF]" /> โค้ดส่วนลด
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="LOCAL15, FREEDEL"
                      className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs uppercase focus:border-[#1677FF] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onPromoCodeChange(promoInput.trim().toUpperCase())
                      }
                      className="rounded-xl bg-[#1677FF] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      ใช้โค้ด
                    </button>
                  </div>
                  {claimedForThisShop.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {claimedForThisShop.map((c) => {
                        const isSelected =
                          appliedPromoCode.toUpperCase() ===
                          c.code.toUpperCase();
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              setPromoInput(c.code);
                              onPromoCodeChange(c.code);
                            }}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? "border-[#1677FF] bg-[#EDF5FF] text-[#0958D9]"
                                : "border-dashed border-[#93C5FD] bg-white text-[#1677FF] hover:bg-[#F4F9FF]"
                            }`}
                          >
                            <Tag className="h-3 w-3" />
                            <span>
                              {c.code} ({c.title})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {couponMessage && (
                    <p
                      className={`text-[11px] font-semibold ${
                        discount > 0 || activeCoupon?.type === "free_delivery"
                          ? "text-[#10B981]"
                          : "text-rose-500"
                      }`}
                    >
                      {couponMessage}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 border-t border-[#F1F5F9] pt-3">
                  <h3 className="text-xs font-bold text-[#64748B] flex items-center gap-1">
                    <CreditCard className="h-3.5 w-3.5 text-[#1677FF]" />{" "}
                    วิธีชำระเงิน
                  </h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PAYMENT_METHODS.map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`rounded-xl border p-2 text-left cursor-pointer ${
                          paymentMethod === pm.id
                            ? "border-[#1677FF] bg-[#EDF5FF]"
                            : "border-[#E2E8F0]"
                        }`}
                      >
                        <p className="text-xs font-bold text-[#111827]">
                          {pm.label}
                        </p>
                        <p className="text-[10px] text-[#64748B]">{pm.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Detailed Payment Summary / Receipt */}
              <div className="rounded-2xl bg-white p-3.5 space-y-3 border border-[#E6EDF5]">
                <h3 className="text-xs font-bold text-[#111827] flex items-center gap-1.5">
                  <ReceiptText className="h-3.5 w-3.5 text-[#1677FF]" />
                  สรุปรายละเอียดการชำระเงิน
                </h3>

                {/* Itemized Services */}
                <div className="space-y-1.5 text-xs">
                  {detailedItems.map(({ service, quantity }) => (
                    <div
                      key={`sum-${service.id}`}
                      className="flex items-start justify-between gap-2 text-[#334155]"
                    >
                      <span className="min-w-0 flex-1">
                        {service.name}{" "}
                        <span className="text-[#94A3B8]">
                          × {quantity} {service.unit}
                        </span>
                      </span>
                      <span className="shrink-0 font-medium text-[#111827]">
                        ฿{(service.price * quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}

                  {/* Extra Care Options */}
                  {detergentObj.price > 0 && (
                    <div className="flex items-start justify-between gap-2 text-[#64748B]">
                      <span>น้ำยา: {detergentObj.label}</span>
                      <span className="shrink-0">+฿{detergentObj.price}</span>
                    </div>
                  )}
                  {scentObj.price > 0 && (
                    <div className="flex items-start justify-between gap-2 text-[#64748B]">
                      <span>กลิ่น: {scentObj.label}</span>
                      <span className="shrink-0">+฿{scentObj.price}</span>
                    </div>
                  )}
                  {finishingObj.price > 0 && (
                    <div className="flex items-start justify-between gap-2 text-[#64748B]">
                      <span>{finishingObj.label}</span>
                      <span className="shrink-0">+฿{finishingObj.price}</span>
                    </div>
                  )}
                  {expressFee > 0 && (
                    <div className="flex items-start justify-between gap-2 text-[#0958D9]">
                      <span>บริการซักด่วน 6-8 ชม.</span>
                      <span className="shrink-0 font-medium">+฿{expressFee}</span>
                    </div>
                  )}
                </div>

                {/* Delivery & Discount Breakdown */}
                <div className="space-y-1.5 border-t border-dashed border-[#E2E8F0] pt-2.5 text-xs">
                  <div className="flex justify-between text-[#64748B]">
                    <span>ค่าบริการรวม</span>
                    <span className="text-[#111827]">
                      ฿{(subtotal + careFee + expressFee).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#64748B]">
                    <span>
                      ค่ารับ-ส่งถึงบ้าน
                      {deliveryFee === 0 && shop.deliveryFee > 0 && (
                        <span className="ml-1 text-[10px] text-[#10B981]">
                          (
                          {activeCoupon?.type === "free_delivery"
                            ? `โค้ด ${activeCoupon.code}`
                            : `ครบ ฿${shop.freeDeliveryMin}`}
                          )
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-1.5">
                      {deliveryFee === 0 && shop.deliveryFee > 0 && (
                        <span className="text-[#94A3B8] line-through">
                          ฿{shop.deliveryFee}
                        </span>
                      )}
                      <span
                        className={
                          deliveryFee === 0
                            ? "font-semibold text-[#10B981]"
                            : "text-[#111827]"
                        }
                      >
                        {deliveryFee === 0 ? "ฟรี" : `฿${deliveryFee}`}
                      </span>
                    </span>
                  </div>

                  <div className="flex justify-between text-[#64748B]">
                    <span>
                      ส่วนลด
                      {activeCoupon && discount > 0 && (
                        <span className="ml-1 font-mono text-[10px] text-[#10B981]">
                          ({activeCoupon.code})
                        </span>
                      )}
                    </span>
                    <span
                      className={
                        discount > 0
                          ? "font-semibold text-[#10B981]"
                          : "text-[#94A3B8]"
                      }
                    >
                      {discount > 0 ? `-฿${discount.toLocaleString()}` : "฿0"}
                    </span>
                  </div>
                </div>

                {/* Grand Total */}
                <div className="flex items-center justify-between border-t border-[#E6EDF5] pt-2.5">
                  <div>
                    <p className="text-sm font-bold text-[#111827]">
                      รวมทั้งหมด
                    </p>
                    <p className="text-[10px] text-[#64748B]">
                      ชำระผ่าน{" "}
                      {PAYMENT_METHODS.find((p) => p.id === paymentMethod)
                        ?.label ?? "PromptPay QR"}
                    </p>
                  </div>
                  <span className="text-lg font-bold text-[#1677FF]">
                    ฿{grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Bottom Summary & CTA */}
        {shop && detailedItems.length > 0 && (
          <div className="border-t border-[#E6EDF5] bg-white px-4 pt-3 pb-5 space-y-2.5">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <span>ค่าบริการ ({detailedItems.reduce((s, i) => s + i.quantity, 0)} รายการ)</span>
                <span>฿{(subtotal + careFee + expressFee).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>ค่ารับ-ส่ง</span>
                <span className={deliveryFee === 0 ? "text-[#10B981] font-semibold" : ""}>
                  {deliveryFee === 0 ? "ฟรี" : `฿${deliveryFee}`}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#10B981] font-semibold">
                  <span>ส่วนลด ({activeCoupon?.code})</span>
                  <span>-฿{discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#F1F5F9] pt-1.5 text-sm font-bold text-[#111827]">
                <span>ยอดชำระทั้งหมด</span>
                <span className="text-[#1677FF]">
                  ฿{grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#1677FF] py-3 text-sm font-bold text-white shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
            >
              ยืนยันส่งซัก • ฿{grandTotal.toLocaleString()}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
