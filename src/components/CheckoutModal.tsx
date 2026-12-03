import React, { useState } from 'react';
import { Check, Copy, Minus, Plus, Upload, X } from 'lucide-react';
import {
  EZ_CASH_NUMBER,
  Order,
  Product,
  ProductRegion,
  UserProfile,
} from '../types/store';
import { formatLkr } from '../utils/storage';

interface CheckoutModalProps {
  product: Product | null;
  region: ProductRegion;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitOrder: (payload: {
    product: Product;
    region: ProductRegion;
    quantity: number;
    playerUid?: string;
    recipientEmail?: string;
    buyerName: string;
    buyerEmail: string;
    whatsappNumber: string;
    ezCashRef: string;
    screenshotDataUrl?: string;
    instantRelease: boolean;
  }) => Order;
  onNotify: (msg: string) => void;
}

export function CheckoutModal({
  product,
  region,
  user,
  onClose,
  onSubmitOrder,
  onNotify,
}: CheckoutModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [playerUid, setPlayerUid] = useState('');
  const [recipientEmail, setRecipientEmail] = useState(user?.email || '');
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [ezCashRef, setEzCashRef] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | undefined>(undefined);
  const [screenshotName, setScreenshotName] = useState('');
  const [instantRelease, setInstantRelease] = useState(true);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [error, setError] = useState('');

  if (!product) return null;

  const isFreeFire = product.category === 'freefire';
  const totalPriceLkr = product.priceLkr * quantity;

  const handleCopyEzCash = async () => {
    try {
      await navigator.clipboard.writeText(EZ_CASH_NUMBER);
      setCopiedNumber(true);
      onNotify(`eZ Cash number ${EZ_CASH_NUMBER} copied.`);
      setTimeout(() => setCopiedNumber(false), 2200);
    } catch {
      onNotify('Copy failed — please note 0758500536.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Screenshot file must be smaller than 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScreenshotDataUrl(reader.result);
        setScreenshotName(file.name);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isFreeFire) {
      const cleanUid = playerUid.trim();
      if (!/^\d{6,14}$/.test(cleanUid)) {
        setError('Please enter a valid Free Fire Player ID (UID) using 6–14 digits.');
        return;
      }
    } else {
      const cleanEmail = recipientEmail.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setError('Please enter a valid Recipient / Buyer Email Address.');
        return;
      }
    }

    if (!buyerName.trim()) {
      setError('Please enter your Buyer Name.');
      return;
    }

    if (!/^[0-9+\-\s]{9,15}$/.test(whatsappNumber.trim())) {
      setError('Please enter a valid WhatsApp Number (e.g. 0771234567).');
      return;
    }

    if (ezCashRef.trim().length < 4) {
      setError('Please enter your eZ Cash Transaction Reference or Sender Number.');
      return;
    }

    onSubmitOrder({
      product,
      region,
      quantity,
      playerUid: isFreeFire ? playerUid.trim() : undefined,
      recipientEmail: !isFreeFire ? recipientEmail.trim() : undefined,
      buyerName: buyerName.trim(),
      buyerEmail: user?.email || (!isFreeFire ? recipientEmail.trim() : 'guest@redeemhub.lk'),
      whatsappNumber: whatsappNumber.trim(),
      ezCashRef: ezCashRef.trim(),
      screenshotDataUrl,
      instantRelease,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="w-full sm:max-w-xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#10141E] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-medium text-blue-400">
              eZ Cash Checkout · {isFreeFire ? 'Free Fire' : 'Google Play Store'}
            </p>
            <h2 id="checkout-modal-title" className="font-display text-lg font-bold text-white">
              {product.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Package Summary & Quantity */}
          <div className="rounded-xl bg-[#090B10] border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400">
                Region: <span className="text-slate-200 font-semibold">{region}</span> · Unit Price:{' '}
                <span className="font-mono text-slate-200">{formatLkr(product.priceLkr)}</span>
              </p>
              <p className="font-mono text-xl font-bold text-white mt-1 tabular-nums">
                Total: {formatLkr(totalPriceLkr)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 mr-1">Qty</span>
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 rounded-lg bg-[#161C2A] border border-slate-700 hover:border-slate-500 text-white flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono text-sm font-bold text-white w-8 text-center tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                className="w-10 h-10 rounded-lg bg-[#161C2A] border border-slate-700 hover:border-slate-500 text-white flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Official eZ Cash Payment Instructions (ONLY payment method) */}
          <div className="rounded-xl bg-gradient-to-br from-blue-950/40 to-violet-950/40 border border-blue-500/35 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-blue-300">
                Pay via eZ Cash Only (Dialog / Hutch / eZ Cash App)
              </span>
              <span className="text-xs font-mono text-slate-300 tabular-nums">
                {formatLkr(totalPriceLkr)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg bg-[#090B10]/90 border border-slate-800 px-3.5 py-2.5">
              <div>
                <p className="text-[11px] text-slate-400">Official eZ Cash Number</p>
                <p className="font-mono text-lg font-bold text-white tracking-wider">
                  {EZ_CASH_NUMBER}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyEzCash}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedNumber ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Number</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Send exactly <strong className="text-white">{formatLkr(totalPriceLkr)}</strong> to{' '}
              <strong className="font-mono text-white">{EZ_CASH_NUMBER}</strong> via eZ Cash, then enter your Transaction Reference or Sender Number below.
            </p>
          </div>

          {/* Required Order Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isFreeFire ? (
              <div className="sm:col-span-2">
                <label htmlFor="ff-uid" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Free Fire Player ID (UID) *
                </label>
                <input
                  id="ff-uid"
                  type="text"
                  inputMode="numeric"
                  required
                  value={playerUid}
                  onChange={(e) => {
                    setPlayerUid(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g. 2489103745"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none font-mono text-sm text-white placeholder:text-slate-500"
                />
              </div>
            ) : (
              <div className="sm:col-span-2">
                <label htmlFor="gp-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Recipient / Buyer Email Address *
                </label>
                <input
                  id="gp-email"
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => {
                    setRecipientEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="player@gmail.com"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-violet-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
              </div>
            )}

            <div>
              <label htmlFor="buyer-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Buyer Name *
              </label>
              <input
                id="buyer-name"
                type="text"
                required
                value={buyerName}
                onChange={(e) => {
                  setBuyerName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Your full name"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="whatsapp-num" className="block text-xs font-medium text-slate-300 mb-1.5">
                WhatsApp Number *
              </label>
              <input
                id="whatsapp-num"
                type="tel"
                required
                value={whatsappNumber}
                onChange={(e) => {
                  setWhatsappNumber(e.target.value);
                  if (error) setError('');
                }}
                placeholder="077 123 4567"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none font-mono text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ezcash-ref" className="block text-xs font-medium text-slate-300 mb-1.5">
                eZ Cash Transaction Reference / Sender Number *
              </label>
              <input
                id="ezcash-ref"
                type="text"
                required
                value={ezCashRef}
                onChange={(e) => {
                  setEzCashRef(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. EZC-8492019 or 0771234567"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none font-mono text-sm text-white placeholder:text-slate-500"
              />
            </div>

            {/* Optional Payment Screenshot Upload */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Payment Screenshot (Optional)
              </label>
              <label className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#090B10] border border-dashed border-slate-700 hover:border-blue-500/60 flex items-center justify-between gap-3 cursor-pointer transition-colors">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Upload className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-xs text-slate-300 truncate">
                    {screenshotName ? screenshotName : 'Upload eZ Cash SMS or App receipt screenshot'}
                  </span>
                </div>
                <span className="text-xs font-medium text-blue-400 shrink-0">
                  {screenshotDataUrl ? 'Change' : 'Browse'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Code Release Mode */}
          <div className="rounded-xl bg-[#090B10] border border-slate-800 p-3.5 space-y-2">
            <p className="text-xs font-medium text-slate-300">Order Fulfillment Mode</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setInstantRelease(true)}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-left border transition-colors cursor-pointer ${
                  instantRelease
                    ? 'bg-blue-600/15 border-blue-500/60 text-white'
                    : 'bg-[#10141E] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <p className="text-xs font-semibold">Instant Code Release</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Auto-issue voucher &amp; view receipt now
                </p>
              </button>
              <button
                type="button"
                onClick={() => setInstantRelease(false)}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-left border transition-colors cursor-pointer ${
                  !instantRelease
                    ? 'bg-violet-600/15 border-violet-500/60 text-white'
                    : 'bg-[#10141E] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <p className="text-xs font-semibold">Admin Manual Review</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Queue order for admin approval
                </p>
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-400 font-medium">{error}</p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold transition-all cursor-pointer"
          >
            Confirm eZ Cash Order · {formatLkr(totalPriceLkr)}
          </button>
        </form>
      </div>
    </div>
  );
}
