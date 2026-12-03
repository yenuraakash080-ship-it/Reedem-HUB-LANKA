import { useState } from 'react';
import { Check, CheckCircle2, Copy, Download, ExternalLink } from 'lucide-react';
import { Order } from '../types/store';
import { downloadReceiptImage } from '../utils/receiptCanvas';
import { formatLkr } from '../utils/storage';

interface RedeemSuccessCardProps {
  order: Order;
  onNotify: (msg: string) => void;
}

export function RedeemSuccessCard({ order, onNotify }: RedeemSuccessCardProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  const primaryCode = order.redeemCodes[0] || '';
  const allCodesJoined = order.redeemCodes.join(', ');

  const handleCopyCode = async (codeToCopy: string) => {
    try {
      await navigator.clipboard.writeText(codeToCopy);
      setCopiedCode(codeToCopy);
      onNotify('Redeem code copied to clipboard.');
      setTimeout(() => setCopiedCode(null), 2200);
    } catch {
      onNotify('Copy failed — please select and copy manually.');
    }
  };

  const handleOfficialRedirect = async (portalName: string) => {
    if (allCodesJoined) {
      try {
        await navigator.clipboard.writeText(primaryCode);
        onNotify(`Code copied! Opening ${portalName}...`);
      } catch {
        onNotify(`Opening ${portalName}...`);
      }
    }
  };

  const handleDownloadReceipt = () => {
    const ok = downloadReceiptImage(order);
    if (ok) {
      setDownloaded(true);
      onNotify(`Receipt PNG downloaded (${order.id}).`);
      setTimeout(() => setDownloaded(false), 2500);
    }
  };

  const isFreeFire = order.category === 'freefire';

  return (
    <div className="rounded-2xl bg-[#10141E] border border-blue-500/35 overflow-hidden">
      {/* Top accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />

      <div className="p-5 sm:p-6 space-y-5">
        {/* Success Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-400">
                Redeem Success · Verified eZ Cash Order
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                {order.productTitle}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {isFreeFire ? 'Garena Free Fire' : 'Google Play Store'} · Region: {order.region} · Order {order.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#161C2A] hover:bg-[#1E2638] border border-slate-700 text-xs sm:text-sm font-semibold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-blue-400" />
            <span>{downloaded ? 'Receipt Saved' : 'Download Receipt Image'}</span>
          </button>
        </div>

        {/* Redeem Code Box */}
        <div className="rounded-xl bg-[#090B10] border border-blue-500/30 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-blue-300">
              {order.redeemCodes.length > 1 ? 'Your Redeem Codes' : 'Your Redeem Code'}
            </span>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              Qty: {order.quantity}
            </span>
          </div>

          <div className="space-y-2">
            {order.redeemCodes.map((code, idx) => (
              <div
                key={`${order.id}-code-${idx}`}
                className="flex items-center justify-between gap-3 rounded-lg bg-[#111623] border border-slate-800 px-3.5 py-2.5"
              >
                <code className="font-mono text-sm sm:text-base font-bold text-white tracking-wider break-all">
                  {code}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyCode(code)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  {copiedCode === code ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Key Order Summary Fields (Strict Free Fire UID vs Google Play Email) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="rounded-xl bg-[#0B0E16] border border-slate-800/90 px-4 py-3">
            <p className="text-xs text-slate-400">
              {isFreeFire ? 'Game ID (UID)' : 'Email Address'}
            </p>
            <p className="font-mono text-sm font-semibold text-white mt-1 truncate">
              {isFreeFire
                ? order.playerUid || 'N/A'
                : order.recipientEmail || order.buyerEmail}
            </p>
          </div>

          <div className="rounded-xl bg-[#0B0E16] border border-slate-800/90 px-4 py-3">
            <p className="text-xs text-slate-400">Order Price (LKR)</p>
            <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
              {formatLkr(order.totalPriceLkr)}
            </p>
          </div>

          <div className="rounded-xl bg-[#0B0E16] border border-slate-800/90 px-4 py-3">
            <p className="text-xs text-slate-400">Order Count / Quantity</p>
            <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
              Qty: {order.quantity}
            </p>
          </div>
        </div>

        {/* Official Redirect Buttons (Copies code + opens official site in new tab) */}
        <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href="https://reward.ff.garena.com/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleOfficialRedirect('Garena Official')}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <span>Redeem on Garena Official</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>

          <a
            href="https://play.google.com/redeem"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleOfficialRedirect('Google Play Store')}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <span>Redeem on Google Play Store</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}
