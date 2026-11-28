"use client";

import { useState } from "react";
import { Check, MapPin, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import {
  DETERGENT_OPTIONS,
  FINISHING_OPTIONS,
  SCENT_OPTIONS,
} from "@/lib/mock-data";
import { SavedAddress, UserProfile } from "@/lib/types";

interface ProfileViewProps {
  user: UserProfile;
  addresses: SavedAddress[];
  onAddAddress: (addr: Omit<SavedAddress, "id" | "isDefault">) => void;
  onSetDefaultAddress: (id: string) => void;
  onDeleteAddress: (id: string) => void;
  onUpdatePreferences: (prefs: UserProfile["defaultPreferences"]) => void;
}

export default function ProfileView({
  user,
  addresses,
  onAddAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  onUpdatePreferences,
}: ProfileViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState("");
  const [detail, setDetail] = useState("");
  const [dropoffNote, setDropoffNote] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !detail.trim()) return;
    onAddAddress({
      label: label.trim(),
      recipient: user.name,
      phone: user.phone,
      detail: detail.trim(),
      dropoffNote: dropoffNote.trim() || "โทรแจ้งเมื่อถึงหน้าอาคาร",
    });
    setLabel("");
    setDetail("");
    setDropoffNote("");
    setShowAddForm(false);
  };

  return (
    <div className="animate-fade pb-8">
      {/* Mobile Blue Profile Header */}
      <header className="md:hidden bg-[#1677FF] px-4 pt-5 pb-6 text-white">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-xl font-bold">
            ณ
          </div>
          <div>
            <h1 className="text-lg font-bold">{user.name}</h1>
            <p className="text-xs text-blue-100">
              {user.phone} • {user.points.toLocaleString()} คะแนนสะสม
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 md:px-6 pt-4 md:pt-8">
        {/* Desktop Profile Summary Card */}
        <div className="hidden md:flex items-center justify-between rounded-3xl bg-[#1677FF] p-6 text-white shadow-xs">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
              ณ
            </div>
            <div>
              <h1 className="text-xl font-bold">{user.name}</h1>
              <p className="text-sm text-blue-100">
                {user.phone} • {user.email}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-blue-100">คะแนนสะสม</p>
            <p className="text-2xl font-bold">{user.points.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Saved Addresses */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827] flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#1677FF]" />
              ที่อยู่รับ-ส่งผ้า
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-[#EDF5FF] px-3 py-1 text-xs font-semibold text-[#1677FF] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> เพิ่มที่อยู่
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleSave}
              className="rounded-2xl border border-[#BFDBFE] bg-white p-3.5 space-y-2.5"
            >
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="ชื่อสถานที่ เช่น บ้าน, ออฟฟิศ"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
              />
              <textarea
                required
                rows={2}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder="รายละเอียดที่อยู่ อาคาร ชั้น ห้อง..."
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
              />
              <input
                type="text"
                value={dropoffNote}
                onChange={(e) => setDropoffNote(e.target.value)}
                placeholder="หมายเหตุจุดฝากผ้า (ไม่บังคับ)"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-xs text-[#64748B] cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#1677FF] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  บันทึก
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`rounded-2xl border bg-white p-3.5 ${
                  addr.isDefault ? "border-[#1677FF]" : "border-[#E6EDF5]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#111827]">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#EDF5FF] px-2 py-0.5 text-[10px] font-bold text-[#1677FF]">
                          <Check className="h-2.5 w-2.5" /> หลัก
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                      {addr.detail}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                      {addr.dropoffNote}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => onSetDefaultAddress(addr.id)}
                        className="rounded-full border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-medium text-[#475569] cursor-pointer"
                      >
                        ใช้ที่อยู่นี้
                      </button>
                    )}
                    {addresses.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteAddress(addr.id)}
                        aria-label="ลบที่อยู่"
                        className="p-1.5 text-[#94A3B8] hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Default Care Preferences */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E6EDF5] bg-white p-4 md:p-5 space-y-3.5">
          <h2 className="text-sm font-bold text-[#111827] flex items-center gap-1.5">
            <SlidersHorizontal className="h-4 w-4 text-[#1677FF]" />
            ตั้งค่าการซักเริ่มต้น
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[#64748B] mb-1">น้ำยาซักผ้า</label>
              <select
                value={user.defaultPreferences.detergentId}
                onChange={(e) =>
                  onUpdatePreferences({
                    ...user.defaultPreferences,
                    detergentId: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
              >
                {DETERGENT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label} {o.price > 0 ? `(+฿${o.price})` : "(ฟรี)"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#64748B] mb-1">
                กลิ่นปรับผ้านุ่ม
              </label>
              <select
                value={user.defaultPreferences.scentId}
                onChange={(e) =>
                  onUpdatePreferences({
                    ...user.defaultPreferences,
                    scentId: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
              >
                {SCENT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label} {o.price > 0 ? `(+฿${o.price})` : "(ฟรี)"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#64748B] mb-1">การจัดเก็บผ้า</label>
              <select
                value={user.defaultPreferences.finishingId}
                onChange={(e) =>
                  onUpdatePreferences({
                    ...user.defaultPreferences,
                    finishingId: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#1677FF] focus:outline-none"
              >
                {FINISHING_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label} {o.price > 0 ? `(+฿${o.price})` : "(ฟรี)"}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-[#F1F5F9] pt-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#334155]">ไม่ใช้น้ำยาฟอกขาว</span>
                <input
                  type="checkbox"
                  checked={user.defaultPreferences.noBleach}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...user.defaultPreferences,
                      noBleach: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#1677FF]"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#334155]">
                  ฝากผ้าที่นิติบุคคลได้เมื่อไม่อยู่ห้อง
                </span>
                <input
                  type="checkbox"
                  checked={user.defaultPreferences.leaveAtLobby}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...user.defaultPreferences,
                      leaveAtLobby: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#1677FF]"
                />
              </label>
            </div>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}
