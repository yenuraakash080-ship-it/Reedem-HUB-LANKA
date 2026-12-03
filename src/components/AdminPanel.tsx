import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Plus, ShieldCheck, Tag, Trash2, XCircle } from 'lucide-react';
import { Order, Product, StockInventory, UserProfile } from '../types/store';
import { formatLkr, generateVoucherCode, isAdminUser } from '../utils/storage';

interface AdminPanelProps {
  user: UserProfile | null;
  products: Product[];
  orders: Order[];
  stock: StockInventory;
  onApproveOrder: (orderId: string, codes: string[]) => void;
  onRejectOrder: (orderId: string, reason: string) => void;
  onAddStockCodes: (productId: string, newCodes: string[]) => void;
  onRemoveStockCode: (productId: string, codeIndex: number) => void;
  onUpdatePrice: (productId: string, newPriceLkr: number) => void;
  onNotify: (msg: string) => void;
}

type AdminSection = 'orders' | 'stock' | 'prices';

export function AdminPanel({
  user,
  products,
  orders,
  stock,
  onApproveOrder,
  onRejectOrder,
  onAddStockCodes,
  onRemoveStockCode,
  onUpdatePrice,
  onNotify,
}: AdminPanelProps) {
  const [section, setSection] = useState<AdminSection>('orders');
  const [customCodesByOrder, setCustomCodesByOrder] = useState<Record<string, string>>({});
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || 'ff-100');
  const [bulkCodeInput, setBulkCodeInput] = useState('');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Strict hard guard: only yenuraakash080@gmail.com may access AdminPanel
  if (!isAdminUser(user)) {
    return null;
  }

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const processedOrders = orders.filter((o) => o.status !== 'pending');
  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];
  const selectedStock = stock[selectedProductId] || [];

  const handleApproveClick = (order: Order) => {
    const typed = (customCodesByOrder[order.id] || '').trim();
    let codesToRelease: string[] = [];

    if (typed) {
      codesToRelease = typed
        .split(/[\n,]+/)
        .map((c) => c.trim())
        .filter(Boolean);
    } else {
      const available = stock[order.productId] || [];
      for (let i = 0; i < order.quantity; i += 1) {
        if (available[i]) {
          codesToRelease.push(available[i]);
        } else {
          codesToRelease.push(generateVoucherCode(order.category, order.region));
        }
      }
    }

    if (codesToRelease.length === 0) {
      onNotify('Enter or generate at least one redeem code.');
      return;
    }

    onApproveOrder(order.id, codesToRelease);
    setCustomCodesByOrder((prev) => {
      const next = { ...prev };
      delete next[order.id];
      return next;
    });
  };

  const handleAddCodesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = bulkCodeInput
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (parsed.length === 0) {
      onNotify('Paste at least one redeem code (one per line).');
      return;
    }
    onAddStockCodes(selectedProductId, parsed);
    setBulkCodeInput('');
  };

  const handleSavePrice = (product: Product) => {
    const raw = priceDrafts[product.id];
    const parsed = Number(raw !== undefined ? raw : product.priceLkr);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      onNotify('Enter a valid LKR price greater than 0.');
      return;
    }
    onUpdatePrice(product.id, Math.round(parsed));
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });
  };

  return (
    <section className="py-8 md:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-[#10141E] border border-violet-500/35 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <p className="text-xs font-medium text-violet-400">
                Authorized Owner · {user?.email}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                Redeem Hub Lanka Admin Panel
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Verify eZ Cash orders, manage redeem code stock, and update LKR pricing
              </p>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#090B10] border border-slate-800 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setSection('orders')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                section === 'orders'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Orders ({pendingOrders.length} Pending)
            </button>
            <button
              type="button"
              onClick={() => setSection('stock')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                section === 'stock'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Code Stock
            </button>
            <button
              type="button"
              onClick={() => setSection('prices')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                section === 'prices'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Edit LKR Prices
            </button>
          </div>
        </div>

        {/* Section 1: Orders Verification */}
        {section === 'orders' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Pending eZ Cash Orders ({pendingOrders.length})
              </h3>

              {pendingOrders.length === 0 ? (
                <div className="rounded-2xl bg-[#10141E] border border-slate-800 p-8 text-center text-sm text-slate-400">
                  No pending eZ Cash orders waiting for review.
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingOrders.map((order) => {
                    const availableStock = stock[order.productId] || [];
                    const isFreeFire = order.category === 'freefire';

                    return (
                      <div
                        key={order.id}
                        className="rounded-2xl bg-[#10141E] border border-amber-500/35 p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-mono text-amber-400">
                              {order.id} · Pending Verification
                            </p>
                            <h4 className="font-display text-lg font-bold text-white mt-0.5">
                              {order.productTitle} (Qty: {order.quantity}) ·{' '}
                              <span className="font-mono">{formatLkr(order.totalPriceLkr)}</span>
                            </h4>
                            <p className="text-xs text-slate-400 mt-1">
                              Buyer: {order.buyerName} · WhatsApp:{' '}
                              <span className="font-mono text-slate-200">{order.whatsappNumber}</span> · Region: {order.region}
                            </p>
                          </div>

                          <span className="text-xs font-mono text-slate-400">
                            Stock available: {availableStock.length}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="rounded-xl bg-[#090B10] border border-slate-800 px-3.5 py-2.5">
                            <p className="text-[11px] text-slate-400">
                              {isFreeFire ? 'Free Fire UID' : 'Recipient Email'}
                            </p>
                            <p className="font-mono text-xs sm:text-sm font-semibold text-white mt-0.5 truncate">
                              {isFreeFire ? order.playerUid : order.recipientEmail}
                            </p>
                          </div>
                          <div className="rounded-xl bg-[#090B10] border border-slate-800 px-3.5 py-2.5 sm:col-span-2">
                            <p className="text-[11px] text-slate-400">
                              eZ Cash Sender / Transaction Ref
                            </p>
                            <p className="font-mono text-xs sm:text-sm font-semibold text-blue-300 mt-0.5">
                              {order.ezCashRef}
                            </p>
                          </div>
                        </div>

                        {order.screenshotDataUrl && (
                          <div className="rounded-xl bg-[#090B10] border border-slate-800 p-3">
                            <p className="text-xs text-slate-400 mb-2">Uploaded Payment Screenshot</p>
                            <img
                              src={order.screenshotDataUrl}
                              alt={`Payment proof for ${order.id}`}
                              className="max-h-48 rounded-lg border border-slate-800 object-contain"
                            />
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-3 pt-1">
                          <input
                            type="text"
                            value={customCodesByOrder[order.id] ?? ''}
                            onChange={(e) =>
                              setCustomCodesByOrder((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                            placeholder={
                              availableStock[0]
                                ? `Leave blank to pull stock (${availableStock[0]}) or type custom code`
                                : 'Leave blank to auto-generate or enter redeem code(s)'
                            }
                            className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-violet-500 focus:outline-none font-mono text-xs text-white placeholder:text-slate-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleApproveClick(order)}
                            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Approve &amp; Release Code</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRejectOrder(
                                order.id,
                                'eZ Cash transaction reference could not be verified.'
                              )
                            }
                            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {processedOrders.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-800/80">
                <h3 className="font-display text-base font-semibold text-slate-200">
                  Recent Processed Orders ({processedOrders.length})
                </h3>
                <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#10141E]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-3 px-4 font-medium">Order ID</th>
                        <th className="py-3 px-4 font-medium">Package</th>
                        <th className="py-3 px-4 font-medium">Target UID / Email</th>
                        <th className="py-3 px-4 font-medium">Amount</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium">Issued Code(s)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {processedOrders.map((order) => (
                        <tr key={order.id} className="text-slate-200">
                          <td className="py-3 px-4 font-mono">{order.id}</td>
                          <td className="py-3 px-4">
                            {order.productTitle} (x{order.quantity})
                          </td>
                          <td className="py-3 px-4 font-mono">
                            {order.category === 'freefire'
                              ? order.playerUid
                              : order.recipientEmail}
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums">
                            {formatLkr(order.totalPriceLkr)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={
                                order.status === 'approved'
                                  ? 'text-emerald-400 font-semibold'
                                  : 'text-rose-400 font-semibold'
                              }
                            >
                              {order.status === 'approved' ? 'Approved' : 'Rejected'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-blue-300">
                            {order.redeemCodes.join(', ') || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section 2: Add & Manage Redeem Code Stock */}
        {section === 'stock' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddCodesSubmit}
              className="lg:col-span-5 rounded-2xl bg-[#10141E] border border-slate-800 p-5 space-y-4"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-400" />
                <h3 className="font-display text-lg font-semibold text-white">
                  Add Redeem Codes to Stock
                </h3>
              </div>

              <div>
                <label htmlFor="stock-product" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Select Package
                </label>
                <select
                  id="stock-product"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none text-sm text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.category === 'freefire' ? 'Free Fire' : 'Google Play'}) — {(stock[p.id] || []).length} left
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bulk-codes" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Redeem Codes (One code per line)
                </label>
                <textarea
                  id="bulk-codes"
                  rows={5}
                  value={bulkCodeInput}
                  onChange={(e) => setBulkCodeInput(e.target.value)}
                  placeholder={'FFLK-9841-2093-88AB\nFFLK-5521-9034-12XY'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none font-mono text-xs text-white placeholder:text-slate-500"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Codes to {selectedProduct?.title}</span>
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-[#10141E] border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Current Stock: {selectedProduct?.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedStock.length} code(s) ready for release
                  </p>
                </div>
              </div>

              {selectedStock.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">
                  No preloaded codes for this package yet. Add codes on the left.
                </p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {selectedStock.map((code, idx) => (
                    <div
                      key={`${selectedProductId}-${code}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#090B10] border border-slate-800 px-3.5 py-2.5"
                    >
                      <code className="font-mono text-xs sm:text-sm text-white">
                        {code}
                      </code>
                      <button
                        type="button"
                        onClick={() => onRemoveStockCode(selectedProductId, idx)}
                        aria-label={`Remove ${code}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section 3: Edit LKR Prices */}
        {section === 'prices' && (
          <div className="rounded-2xl bg-[#10141E] border border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-violet-400" />
              <h3 className="font-display text-lg font-semibold text-white">
                Edit Package Prices (LKR)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((product) => {
                const draftValue =
                  priceDrafts[product.id] !== undefined
                    ? priceDrafts[product.id]
                    : String(product.priceLkr);
                const isChanged = Number(draftValue) !== product.priceLkr;

                return (
                  <div
                    key={product.id}
                    className="rounded-xl bg-[#090B10] border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">
                        {product.category === 'freefire' ? 'Free Fire' : 'Google Play'}
                      </p>
                      <p className="text-sm font-semibold text-white truncate">
                        {product.title}
                      </p>
                      <p className="text-xs font-mono text-blue-300 mt-0.5 tabular-nums">
                        Current: {formatLkr(product.priceLkr)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                          LKR
                        </span>
                        <input
                          type="number"
                          min={1}
                          value={draftValue}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [product.id]: e.target.value,
                            }))
                          }
                          aria-label={`Price in LKR for ${product.title}`}
                          className="w-28 min-h-[40px] pl-11 pr-2.5 py-1.5 rounded-lg bg-[#10141E] border border-slate-700 focus:border-violet-500 focus:outline-none font-mono text-sm text-white tabular-nums"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSavePrice(product)}
                        disabled={!isChanged}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isChanged
                            ? 'bg-violet-600 hover:bg-violet-500 text-white'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
