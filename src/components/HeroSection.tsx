import { useState } from 'react';
import { ArrowRight, Gamepad2 } from 'lucide-react';
import { EZ_CASH_NUMBER } from '../types/store';
import { HERO_IMAGE_PATH } from '../utils/storage';

interface HeroSectionProps {
  onExploreStore: () => void;
}

export function HeroSection({ onExploreStore }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="pt-6 pb-8 md:pt-10 md:pb-12 border-b border-slate-800/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Content Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-blue-400 mb-3">
              Sri Lanka Digital Storefront · LKR Pricing · eZ Cash Verified
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-white leading-[1.12] [text-wrap:balance]">
              Instant Free Fire Vouchers &amp; Google Play Gift Cards
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Top up Garena Free Fire Diamonds or Google Play store credit in Sri Lankan Rupees. Pay securely via eZ Cash to <span className="font-mono text-white font-semibold">{EZ_CASH_NUMBER}</span>, download your verified PNG receipt, and redeem directly on official portals.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreStore}
                className="min-h-[46px] px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shadow-lg shadow-blue-950/50"
              >
                <span>Browse Vouchers</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-400">
                Global · US · Singapore Regions
              </span>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="lg:col-span-6">
            <div className="relative h-56 sm:h-72 lg:h-full lg:min-h-[300px] rounded-2xl overflow-hidden border border-slate-800 bg-[#10141E]">
              {!imgError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Redeem Hub Lanka gaming diamond crystals and digital gift card"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#13182E] to-[#1E1433] flex flex-col items-center justify-center p-6 text-center">
                  <Gamepad2 className="w-12 h-12 text-blue-400 mb-3" />
                  <p className="font-display text-lg font-semibold text-white">
                    Redeem Hub Lanka
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Free Fire Diamonds &amp; Google Play Digital Codes
                  </p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B10]/85 via-[#090B10]/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 text-xs text-slate-200">
                <span className="font-medium">eZ Cash Official Merchant · {EZ_CASH_NUMBER}</span>
                <span className="font-mono text-blue-300">Instant PNG Receipt</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
