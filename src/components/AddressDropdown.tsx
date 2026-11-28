"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, Plus } from "lucide-react";
import { SavedAddress } from "@/lib/types";

interface AddressDropdownProps {
  addresses: SavedAddress[];
  onSelectAddress: (id: string) => void;
  onManageAddresses: () => void;
  variant: "desktop" | "mobile";
}

export default function AddressDropdown({
  addresses,
  onSelectAddress,
  onManageAddresses,
  variant,
}: AddressDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentAddress = addresses.find((a) => a.isDefault) ?? addresses[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (id: string) => {
    onSelectAddress(id);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {variant === "desktop" ? (
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
            isOpen
              ? "bg-[#E5F0FF] text-[#0958D9] ring-1 ring-[#93C5FD]"
              : "bg-[#F1F6FC] text-[#334155] hover:bg-[#E5F0FF]"
          }`}
        >
          <MapPin className="h-3.5 w-3.5 text-[#1677FF] shrink-0" />
          <span className="text-[#64748B]">รับ-ส่งที่:</span>
          <span className="font-semibold text-[#111827] max-w-[160px] truncate">
            {currentAddress?.label ?? "เลือกที่อยู่"}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#64748B] transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18">
            <MapPin className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-blue-100 leading-none">
              รับ-ส่งผ้าที่
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-sm font-bold text-white truncate max-w-[180px]">
                {currentAddress?.label ?? "เลือกที่อยู่"}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-blue-100 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </div>
          </div>
        </button>
      )}

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute left-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#DCE6F2] bg-white text-[#111827] shadow-xl shadow-blue-950/12 animate-fade`}
        >
          <div className="border-b border-[#F1F5F9] px-4 py-2.5">
            <p className="text-xs font-bold text-[#64748B]">
              เลือกที่อยู่รับ-ส่งผ้า
            </p>
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-[#F1F5F9]">
            {addresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() => handleSelect(addr.id)}
                className={`flex w-full items-start justify-between gap-2.5 px-4 py-3 text-left transition-colors cursor-pointer ${
                  addr.isDefault
                    ? "bg-[#F4F9FF]"
                    : "hover:bg-[#F8FAFC]"
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <MapPin
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      addr.isDefault ? "text-[#1677FF]" : "text-[#94A3B8]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold truncate ${
                        addr.isDefault ? "text-[#0958D9]" : "text-[#111827]"
                      }`}
                    >
                      {addr.label}
                    </p>
                    <p className="text-[11px] text-[#64748B] line-clamp-2 mt-0.5 leading-relaxed">
                      {addr.detail}
                    </p>
                  </div>
                </div>
                {addr.isDefault && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1677FF] text-white mt-0.5">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="border-t border-[#F1F5F9] bg-[#F8FBFF] p-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onManageAddresses();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-[#1677FF] hover:bg-[#EDF5FF] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>เพิ่มหรือจัดการที่อยู่ทั้งหมด</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
