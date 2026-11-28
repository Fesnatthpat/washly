"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export interface PromoSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  gradientClass: string;
  actionType: "coupon" | "shop";
  actionValue: string;
}

const PROMO_SLIDES: PromoSlide[] = [
  {
    id: "slide-local15",
    tag: "โปรโมชันประจำเดือน",
    title: "ส่งซักร้านใกล้บ้าน ลดทันที 15%",
    subtitle: "ใช้โค้ด LOCAL15 ลดสูงสุด ฿120 ใช้ได้ทุกร้านเมื่อสั่งครบ ฿200",
    ctaLabel: "ใช้โค้ด LOCAL15",
    image: "/shops/shop-ari.jpg",
    gradientClass: "from-[#0B3B8C]/92 via-[#1677FF]/80 to-[#1677FF]/25",
    actionType: "coupon",
    actionValue: "LOCAL15",
  },
  {
    id: "slide-express",
    tag: "บริการด่วน 6 ชม.",
    title: "รีบใช้ผ้า? ซักอบด่วนส่งคืนวันนี้",
    subtitle: "ซักสบาย วอชบาร์ พระราม 9 เปิดรับ-ส่งถึงเที่ยงคืน ใกล้คุณเพียง 0.6 กม.",
    ctaLabel: "ดูร้านซักสบาย",
    image: "/shops/shop-rama9.jpg",
    gradientClass: "from-[#0C4A6E]/92 via-[#0284C7]/80 to-[#0284C7]/25",
    actionType: "shop",
    actionValue: "shop-rama9",
  },
  {
    id: "slide-dryclean",
    tag: "ดูแลผ้าพิเศษ",
    title: "ซักแห้งสูท & สปารองเท้า ลด ฿80",
    subtitle: "กรอกโค้ด CLEAN80 เมื่อสั่งครบ ฿380 ที่อาเตอลิเยร์ เพรส หรือคลีนคิกส์",
    ctaLabel: "รับส่วนลด ฿80",
    image: "/shops/shop-thonglor.jpg",
    gradientClass: "from-[#1E3A5F]/92 via-[#1D4ED8]/78 to-[#1D4ED8]/25",
    actionType: "coupon",
    actionValue: "CLEAN80",
  },
  {
    id: "slide-freedel",
    tag: "ส่งฟรีถึงหน้าห้อง",
    title: "ไม่ต้องแบกผ้าเอง รับ-ส่งฟรี ฿0",
    subtitle: "ใช้โค้ด FREEDEL เมื่อมียอดสั่งซักขั้นต่ำ ฿150 ทุกร้านในพื้นที่",
    ctaLabel: "ใช้โค้ดส่งฟรี",
    image: "/shops/shop-sukhumvit.jpg",
    gradientClass: "from-[#0F4C81]/92 via-[#0EA5E9]/78 to-[#0EA5E9]/25",
    actionType: "coupon",
    actionValue: "FREEDEL",
  },
];

interface PromoBannerCarouselProps {
  onApplyCoupon: (code: string) => void;
  onSelectShop: (shopId: string) => void;
}

export default function PromoBannerCarousel({
  onApplyCoupon,
  onSelectShop,
}: PromoBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slideCount = PROMO_SLIDES.length;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, slideCount]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) goNext();
        else goPrev();
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const handleAction = (slide: PromoSlide) => {
    if (slide.actionType === "coupon") {
      onApplyCoupon(slide.actionValue);
    } else {
      onSelectShop(slide.actionValue);
    }
  };

  return (
    <div
      className="group relative overflow-hidden rounded-2xl md:rounded-3xl bg-[#0F3D85] shadow-sm select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Sliding Track */}
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {PROMO_SLIDES.map((slide) => (
          <div
            key={slide.id}
            className="relative h-44 sm:h-48 md:h-52 w-full shrink-0 overflow-hidden"
          >
            {/* Background Showcase Photo */}
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Directional Blue Overlay for Crisp Legibility */}
            <div
              className={`absolute inset-0 bg-gradient-to-r ${slide.gradientClass}`}
            />

            {/* Slide Content */}
            <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-6 md:px-8 md:py-6 text-white max-w-xl">
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                  {slide.tag}
                </span>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold leading-snug tracking-tight">
                  {slide.title}
                </h2>
                <p className="text-xs sm:text-sm text-blue-50/95 line-clamp-2 leading-relaxed">
                  {slide.subtitle}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleAction(slide)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 md:py-2 text-xs sm:text-sm font-bold text-[#0958D9] shadow-xs hover:bg-blue-50 active:scale-95 transition-all cursor-pointer"
                >
                  <span>{slide.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Left / Right Arrows */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="สไลด์ก่อนหน้า"
        className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#111827] shadow-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="สไลด์ถัดไป"
        className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#111827] shadow-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Dot Indicators */}
      <div className="absolute bottom-3 right-4 md:right-6 z-10 flex items-center gap-1.5">
        {PROMO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`ไปที่แบนเนอร์ ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === activeIndex
                ? "w-6 bg-white"
                : "w-1.5 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
