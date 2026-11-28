"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import {
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  INITIAL_USER_PROFILE,
  LAUNDRY_SHOPS,
  ORDER_STEPS_META,
} from "@/lib/mock-data";
import {
  ActiveTab,
  CartItem,
  Order,
  SavedAddress,
  UserProfile,
} from "@/lib/types";
import BottomNav from "./BottomNav";
import ExploreShopsView from "./ExploreShopsView";
import ShopDetailView from "./ShopDetailView";
import TrackingView from "./TrackingView";
import CouponsView from "./CouponsView";
import ProfileView from "./ProfileView";
import CartCheckoutSheet from "./CartCheckoutSheet";

export default function LaundryApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("explore");
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [favoriteShopIds, setFavoriteShopIds] = useState<string[]>([
    "shop-ari",
    "shop-rama9",
  ]);
  const [claimedCouponCodes, setClaimedCouponCodes] = useState<string[]>([
    "ARI30",
  ]);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [addresses, setAddresses] = useState<SavedAddress[]>(INITIAL_ADDRESSES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  const [cartShopId, setCartShopId] = useState<string | null>("shop-ari");
  const [cart, setCart] = useState<CartItem[]>([
    { serviceId: "ari-basket-5", quantity: 1 },
  ]);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>("");
  const [nextOrderNum, setNextOrderNum] = useState<number>(843);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2800);
  };

  const handleToggleFavorite = (shopId: string) => {
    setFavoriteShopIds((prev) =>
      prev.includes(shopId)
        ? prev.filter((id) => id !== shopId)
        : [...prev, shopId]
    );
  };

  const handleUpdateQuantity = (
    shopId: string,
    serviceId: string,
    delta: number
  ) => {
    if (cartShopId && cartShopId !== shopId && delta > 0) {
      const nextShop = LAUNDRY_SHOPS.find((s) => s.id === shopId);
      setCartShopId(shopId);
      setCart([{ serviceId, quantity: delta }]);
      if (nextShop) {
        showToast(`เปลี่ยนตะกร้าเป็นร้าน ${nextShop.name}`);
      }
      return;
    }

    if (!cartShopId && delta > 0) {
      setCartShopId(shopId);
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.serviceId === serviceId);
      if (!existing && delta > 0) {
        return [...prev, { serviceId, quantity: delta }];
      }
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const remaining = prev.filter((item) => item.serviceId !== serviceId);
        if (remaining.length === 0) setCartShopId(null);
        return remaining;
      }
      return prev.map((item) =>
        item.serviceId === serviceId ? { ...item, quantity: nextQty } : item
      );
    });
  };

  const handleConfirmOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setNextOrderNum((n) => n + 1);
    setCart([]);
    setCartShopId(null);
    setAppliedPromoCode("");
    setIsCartOpen(false);
    setSelectedShopId(null);
    setActiveTab("tracking");
    setUser((prev) => ({
      ...prev,
      points: prev.points + Math.round(newOrder.total / 10),
    }));
    showToast(`สร้างออเดอร์ #${newOrder.id} เรียบร้อยแล้ว`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = ORDER_STEPS_META.findIndex((s) => s.key === order.status);
        if (idx === -1 || idx >= ORDER_STEPS_META.length - 1) return order;
        const nextStep = ORDER_STEPS_META[idx + 1];
        const nowStr = new Date().toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
        });
        showToast(`ออเดอร์ #${order.id} → ${nextStep.label}`);
        return {
          ...order,
          status: nextStep.key,
          timeline: [
            ...order.timeline,
            { step: nextStep.key, time: `29 พ.ย. ${nowStr}` },
          ],
        };
      })
    );
  };

  const handleReorder = (order: Order) => {
    setCartShopId(order.shopId);
    setCart(
      order.items.map((item) => ({
        serviceId: item.serviceId,
        quantity: item.quantity,
      }))
    );
    setIsCartOpen(true);
    showToast(`โหลดรายการจาก ${order.shopName} ลงตะกร้าแล้ว`);
  };

  const handleRateOrder = (orderId: string, rating: number, comment: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, rating, reviewComment: comment } : o
      )
    );
    setUser((prev) => ({ ...prev, points: prev.points + 20 }));
    showToast("ขอบคุณสำหรับรีวิว (+20 แต้ม)");
  };

  const handleApplyCoupon = (code: string) => {
    setAppliedPromoCode(code);
    if (cart.length > 0) {
      setIsCartOpen(true);
      showToast(`ใช้โค้ด ${code} ในตะกร้าแล้ว`);
    } else {
      setSelectedShopId(null);
      setActiveTab("explore");
      showToast(`เก็บโค้ด ${code} แล้ว เลือกร้านได้เลย`);
    }
  };

  const handleClaimCoupon = (code: string, shopName: string) => {
    setClaimedCouponCodes((prev) =>
      prev.includes(code) ? prev : [...prev, code]
    );
    showToast(`เก็บคูปอง ${code} ของร้าน ${shopName} แล้ว`);
  };

  const handleApplyShopCoupon = (shopId: string, code: string) => {
    setAppliedPromoCode(code);
    if (cartShopId === shopId && cart.length > 0) {
      setIsCartOpen(true);
      showToast(`เลือกใช้คูปอง ${code} ในตะกร้าแล้ว`);
    } else {
      setSelectedShopId(shopId);
      setActiveTab("explore");
      showToast(`เลือกคูปอง ${code} แล้ว เพิ่มรายการผ้าของร้านนี้ได้เลย`);
    }
  };

  const handleAddAddress = (addr: Omit<SavedAddress, "id" | "isDefault">) => {
    setAddresses((prev) => [
      ...prev,
      { ...addr, id: `addr-${Date.now()}`, isDefault: false },
    ]);
    showToast(`เพิ่มที่อยู่ "${addr.label}" แล้ว`);
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast("อัปเดตที่อยู่หลักแล้ว");
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      return next;
    });
    showToast("ลบที่อยู่แล้ว");
  };

  const cartShop = LAUNDRY_SHOPS.find((s) => s.id === cartShopId);
  const selectedShop = LAUNDRY_SHOPS.find((s) => s.id === selectedShopId);
  const favoriteShops = LAUNDRY_SHOPS.filter((s) =>
    favoriteShopIds.includes(s.id)
  );
  const claimedShopCoupons = LAUNDRY_SHOPS.flatMap((s) => s.coupons).filter(
    (c) => claimedCouponCodes.includes(c.code)
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartShop
    ? cart.reduce((sum, item) => {
        const svc = cartShop.services.find((s) => s.id === item.serviceId);
        return sum + (svc ? svc.price * item.quantity : 0);
      }, 0)
    : 0;

  const activeOrders = orders.filter((o) => o.status !== "completed");
  const showMobileFloatingCart = cartCount > 0 && cartShop && !isCartOpen;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F7FB]">
      {/* Desktop Top Nav + Mobile Bottom Nav */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab === "explore") setSelectedShopId(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        addresses={addresses}
        onSelectAddress={handleSetDefaultAddress}
        activeOrdersCount={activeOrders.length}
        cartCount={cartCount}
        cartShopName={cartShop?.name}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main
        className={`flex-1 ${
          showMobileFloatingCart ? "pb-32 md:pb-10" : "pb-20 md:pb-10"
        }`}
      >
        {activeTab === "explore" && !selectedShop && (
          <ExploreShopsView
            shops={LAUNDRY_SHOPS}
            addresses={addresses}
            onSelectAddress={handleSetDefaultAddress}
            favoriteShopIds={favoriteShopIds}
            onToggleFavorite={handleToggleFavorite}
            onSelectShop={(id) => {
              setSelectedShopId(id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onApplyCoupon={handleApplyCoupon}
            onGoToProfile={() => setActiveTab("profile")}
          />
        )}

        {activeTab === "explore" && selectedShop && (
          <ShopDetailView
            key={selectedShop.id}
            shop={selectedShop}
            isFavorite={favoriteShopIds.includes(selectedShop.id)}
            onToggleFavorite={handleToggleFavorite}
            claimedCouponCodes={claimedCouponCodes}
            onClaimCoupon={handleClaimCoupon}
            onApplyShopCoupon={handleApplyShopCoupon}
            cartShopId={cartShopId}
            cartShopName={cartShop?.name}
            cart={cart}
            onBack={() => setSelectedShopId(null)}
            onUpdateQuantity={handleUpdateQuantity}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {activeTab === "tracking" && (
          <TrackingView
            orders={orders}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onReorder={handleReorder}
            onRateOrder={handleRateOrder}
            onExploreShops={() => {
              setSelectedShopId(null);
              setActiveTab("explore");
            }}
          />
        )}

        {activeTab === "coupons" && (
          <CouponsView
            claimedShopCoupons={claimedShopCoupons}
            favoriteShops={favoriteShops}
            onApplyCoupon={handleApplyCoupon}
            onApplyShopCoupon={handleApplyShopCoupon}
            onSelectShop={(id) => {
              setSelectedShopId(id);
              setActiveTab("explore");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {activeTab === "profile" && (
          <ProfileView
            user={user}
            addresses={addresses}
            onAddAddress={handleAddAddress}
            onSetDefaultAddress={handleSetDefaultAddress}
            onDeleteAddress={handleDeleteAddress}
            onUpdatePreferences={(prefs) => {
              setUser((prev) => ({ ...prev, defaultPreferences: prefs }));
              showToast("บันทึกการตั้งค่าแล้ว");
            }}
          />
        )}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-[#E2ECF7] bg-white py-6 mt-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-[#64748B]">
          <p>© 2569 ซักใกล้บ้าน — แพลตฟอร์มรวมร้านซักอบรีด & ซักแห้งใกล้คุณ</p>
          <p>เปิดรับ-ส่งทุกวัน 07:00 – 24:00 น. • Line @sakklaibaan</p>
        </div>
      </footer>

      {/* Mobile Floating Cart Bar (Above Bottom Nav) */}
      {showMobileFloatingCart && (
        <div className="md:hidden fixed inset-x-0 bottom-[72px] z-30 px-4">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-[#1677FF] px-4 py-3 text-white shadow-lg shadow-blue-600/30 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-white/20 px-2 text-xs font-bold">
                {cartCount}
              </span>
              <div className="text-left min-w-0">
                <p className="text-xs font-bold truncate">
                  ตะกร้า • {cartShop.name}
                </p>
                <p className="text-[10px] text-blue-100">
                  แตะเพื่อนัดเวลารับผ้า
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 font-bold text-sm">
              <span>฿{cartSubtotal.toLocaleString()}</span>
              <ShoppingBag className="h-4 w-4" />
            </div>
          </button>
        </div>
      )}

      {/* Responsive Checkout: Bottom Sheet on Mobile, Side Drawer on Desktop */}
      <CartCheckoutSheet
        key={isCartOpen ? `open-${cartShopId}-${appliedPromoCode}` : "closed"}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        shop={cartShop}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        addresses={addresses}
        user={user}
        claimedCouponCodes={claimedCouponCodes}
        appliedPromoCode={appliedPromoCode}
        onPromoCodeChange={setAppliedPromoCode}
        nextOrderId={`SK-2026-${String(nextOrderNum).padStart(4, "0")}`}
        onConfirmOrder={handleConfirmOrder}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 md:top-auto md:bottom-6 left-1/2 z-50 -translate-x-1/2 animate-fade">
          <div className="flex items-center gap-2 rounded-full bg-[#111827]/92 px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-lg whitespace-nowrap">
            <Check className="h-4 w-4 text-[#38BDF8] shrink-0" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
