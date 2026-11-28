"use client";

import { useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  Send,
  Truck,
  Volume2,
  X,
} from "lucide-react";
import { Order } from "@/lib/types";

export interface ChatMessage {
  id: string;
  sender: "customer" | "rider";
  text: string;
  time: string;
}

interface RiderChatDrawerProps {
  order: Order;
  initialCallMode?: boolean;
  messages: ChatMessage[];
  onSendMessage: (orderId: string, text: string) => void;
  onClose: () => void;
}

const QUICK_REPLIES = [
  "ฝากไว้ที่นิติบุคคลได้เลยครับ",
  "ถึงแล้วโทรแจ้งด้วยนะครับ",
  "กำลังลงไปรับที่ล็อบบี้ครับ",
  "ขอเลื่อนรับอีก 15 นาทีครับ",
];

export default function RiderChatDrawer({
  order,
  initialCallMode = false,
  messages,
  onSendMessage,
  onClose,
}: RiderChatDrawerProps) {
  const [input, setInput] = useState("");
  const [isCalling, setIsCalling] = useState(initialCallMode);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!isCalling) return;
    const interval = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCalling]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const rider = order.rider;
  if (!rider) return null;

  const formatCallTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendMessage(order.id, trimmed);
    setInput("");
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center md:items-stretch md:justify-end bg-black/45 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex h-[88dvh] md:h-full w-full md:max-w-md flex-col rounded-t-3xl md:rounded-none bg-[#F4F7FB] shadow-2xl animate-sheet overflow-hidden">
        {/* Chat Header */}
        <div className="bg-white px-4 pt-2.5 md:pt-4 pb-3 border-b border-[#E6EDF5]">
          <div className="md:hidden mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#CBD5E1]" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDF5FF] text-[#1677FF]">
                <Truck className="h-5 w-5" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#111827] truncate">
                  {rider.name}{" "}
                  <span className="font-normal text-xs text-amber-500">
                    ★ {rider.rating}
                  </span>
                </h2>
                <p className="text-[11px] text-[#64748B] truncate">
                  {rider.plate} • ออเดอร์ #{order.id}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCallSeconds(0);
                  setIsCalling(true);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#1677FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0958D9] active:scale-95 transition-all cursor-pointer"
                aria-label="โทรหาไรเดอร์"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>โทร</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดแชท"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] hover:bg-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Order Mini Context Strip */}
        <div className="flex items-center justify-between bg-[#EDF5FF] px-4 py-2 text-[11px] text-[#0958D9] border-b border-[#D6E7FF]">
          <span className="truncate font-medium">
            ร้าน {order.shopName} • ส่งที่ {order.addressLabel}
          </span>
          <span className="shrink-0 font-semibold">{rider.phone}</span>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((msg) => {
            const isCustomer = msg.sender === "customer";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isCustomer ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                    isCustomer
                      ? "rounded-br-md bg-[#1677FF] text-white"
                      : "rounded-bl-md border border-[#E6EDF5] bg-white text-[#111827]"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[#94A3B8]">
                  {isCustomer ? "คุณ" : rider.name} • {msg.time}
                </span>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Quick Replies */}
        <div className="flex gap-1.5 overflow-x-auto bg-white px-3 pt-2.5 pb-1.5 border-t border-[#E6EDF5] no-scrollbar">
          {QUICK_REPLIES.map((text) => (
            <button
              key={text}
              type="button"
              onClick={() => onSendMessage(order.id, text)}
              className="shrink-0 rounded-full border border-[#CFE4FF] bg-[#F4F9FF] px-3 py-1 text-[11px] font-medium text-[#0958D9] hover:bg-[#E5F0FF] active:scale-95 transition-all cursor-pointer"
            >
              {text}
            </button>
          ))}
        </div>

        {/* Message Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="พิมพ์ข้อความถึงไรเดอร์..."
            className="flex-1 rounded-full border border-[#DCE6F2] bg-[#F8FAFC] px-4 py-2.5 text-xs sm:text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1677FF] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="ส่งข้อความ"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1677FF] text-white shadow-xs hover:bg-[#0958D9] disabled:opacity-40 active:scale-95 transition-all cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        {/* Simulated In-App Voice Call Overlay */}
        {isCalling && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-between bg-gradient-to-b from-[#0A2540] via-[#0F3D85] to-[#0B1F3A] px-6 py-12 text-white animate-fade">
            <div className="text-center space-y-2 mt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-100">
                <PhoneCall className="h-3.5 w-3.5 animate-pulse" />
                {callSeconds < 2
                  ? "กำลังเชื่อมต่อสาย..."
                  : `กำลังสนทนา • ${formatCallTime(callSeconds)}`}
              </span>
              <div className="mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/10">
                <Truck className="h-11 w-11 text-white" />
              </div>
              <h3 className="pt-3 text-xl font-bold">{rider.name}</h3>
              <p className="text-sm text-blue-200">
                {rider.phone} • {rider.plate}
              </p>
              <p className="text-xs text-blue-300/80">
                ไรเดอร์จัดส่งออเดอร์ #{order.id}
              </p>
            </div>

            <div className="w-full space-y-5">
              <div className="flex items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={() => setIsMuted((v) => !v)}
                  className={`flex flex-col items-center gap-1.5 cursor-pointer ${
                    isMuted ? "text-amber-300" : "text-white/85"
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full ${
                      isMuted ? "bg-white text-[#0F3D85]" : "bg-white/15"
                    }`}
                  >
                    {isMuted ? (
                      <MicOff className="h-5 w-5" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                  </span>
                  <span className="text-[11px]">
                    {isMuted ? "ปิดไมค์อยู่" : "ปิดไมค์"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSpeaker((v) => !v)}
                  className={`flex flex-col items-center gap-1.5 cursor-pointer ${
                    isSpeaker ? "text-sky-300" : "text-white/85"
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full ${
                      isSpeaker ? "bg-white text-[#0F3D85]" : "bg-white/15"
                    }`}
                  >
                    <Volume2 className="h-5 w-5" />
                  </span>
                  <span className="text-[11px]">ลำโพง</span>
                </button>

                <a
                  href={`tel:${rider.phone}`}
                  className="flex flex-col items-center gap-1.5 text-white/85"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 hover:bg-white/25">
                    <Phone className="h-5 w-5" />
                  </span>
                  <span className="text-[11px]">โทรผ่านมือถือ</span>
                </a>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setIsCalling(false)}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-900/40 hover:bg-rose-600 active:scale-95 transition-all cursor-pointer"
                  aria-label="วางสาย"
                >
                  <PhoneOff className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
