import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { EZ_CASH_NUMBER } from '../types/store';

interface RedeemGuideSectionProps {
  onNotify: (msg: string) => void;
}

export function RedeemGuideSection({ onNotify }: RedeemGuideSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(EZ_CASH_NUMBER);
      setCopied(true);
      onNotify(`eZ Cash number ${EZ_CASH_NUMBER} copied.`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Copy failed — please note 0758500536.');
    }
  };

  return (
    <section className="py-8 md:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            How to Buy &amp; Redeem Codes
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Fast eZ Cash payments in Sri Lanka and official Garena / Google Play redemption
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Step 1 */}
          <div className="rounded-2xl bg-[#10141E] border border-slate-800 p-5 space-y-3">
            <p className="text-xs font-mono text-blue-400">01 · Pay via eZ Cash</p>
            <h3 className="font-display text-lg font-semibold text-white">
              Transfer Exact LKR Total
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Send the exact package amount in LKR via Dialog, Hutch, or the eZ Cash app to our official merchant number:
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#090B10] border border-slate-800 px-3.5 py-2.5">
              <span className="font-mono text-sm font-bold text-white">{EZ_CASH_NUMBER}</span>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="rounded-2xl bg-[#10141E] border border-slate-800 p-5 space-y-3">
            <p className="text-xs font-mono text-blue-400">02 · Free Fire Redemption</p>
            <h3 className="font-display text-lg font-semibold text-white">
              Garena Official Portal
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Copy your issued voucher code, open Garena&apos;s official reward site, sign in with your Free Fire account, and paste the code.
            </p>
            <a
              href="https://reward.ff.garena.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/35 text-blue-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Open Garena Official</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Step 3 */}
          <div className="rounded-2xl bg-[#10141E] border border-slate-800 p-5 space-y-3">
            <p className="text-xs font-mono text-violet-400">03 · Google Play Credit</p>
            <h3 className="font-display text-lg font-semibold text-white">
              Google Play Redeem
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Ensure your Google Play country matches your selected region (US or Singapore), open Play Store Redeem, and paste your code.
            </p>
            <a
              href="https://play.google.com/redeem"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 py-2 rounded-xl bg-violet-600/15 hover:bg-violet-600/25 border border-violet-500/35 text-violet-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Open Google Play Redeem</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
