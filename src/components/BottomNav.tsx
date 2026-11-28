"use client";

import {
  Home,
  Package,
  ShoppingBag,
  Ticket,
  User,
} from "lucide-react";
import { ActiveTab, SavedAddress } from "@/lib/types";
import AddressDropdown from "./AddressDropdown";

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  addresses: SavedAddress[];
  onSelectAddress: (id: string) => void;
  activeOrdersCount: number;
  cartCount: number;
  cartShopName?: string;
  cartSubtotal: number;
  onOpenCart: () => void;
}

const TABS: { id: ActiveTab; label: string; icon: typeof Home }[] = [
  { id: "explore", label: "หน้าแรก", icon: Home },
  { id: "tracking", label: "ออเดอร์", icon: Package },
  { id: "coupons", label: "คูปอง", icon: Ticket },
  { id: "profile", label: "ฉัน", icon: User },
];

export default function BottomNav({
  activeTab,
  onTabChange,
  addresses,
  onSelectAddress,
  activeOrdersCount,
  cartCount,
  cartShopName,
  cartSubtotal,
  onOpenCart,
}: BottomNavProps) {
  return (
    <>
      {/* Desktop Top Navigation Bar */}
      <header className="hidden md:block sticky top-0 z-40 border-b border-[#E2ECF7] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onTabChange("explore")}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1677FF] text-sm font-bold text-white">
                ซ
              </span>
              <span className="text-lg font-bold tracking-tight text-[#111827]">
                ซักใกล้บ้าน
              </span>
            </button>

            <AddressDropdown
              addresses={addresses}
              onSelectAddress={onSelectAddress}
              onManageAddresses={() => onTabChange("profile")}
              variant="desktop"
            />
          </div>

          <nav className="flex items-center gap-6">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`relative py-5 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#1677FF]"
                      : "text-[#64748B] hover:text-[#111827]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {tab.label}
                    {tab.id === "tracking" && activeOrdersCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1677FF] px-1 text-[10px] font-bold text-white">
                        {activeOrdersCount}
                      </span>
                    )}
                  </span>
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#1677FF]" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-full bg-[#1677FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0958D9] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="max-w-[130px] truncate">
              {cartCount > 0 && cartShopName ? cartShopName : "ตะกร้าผ้า"}
            </span>
            {cartCount > 0 && (
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">
                {cartCount} • ฿{cartSubtotal.toLocaleString()}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E6EDF5] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid grid-cols-4 h-16">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isActive ? "text-[#1677FF]" : "text-[#8C9BB0]"
                }`}
              >
                <div className="relative">
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={isActive ? 2.4 : 1.9}
                  />
                  {tab.id === "tracking" && activeOrdersCount > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF4D4F] px-1 text-[10px] font-bold text-white">
                      {activeOrdersCount}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
