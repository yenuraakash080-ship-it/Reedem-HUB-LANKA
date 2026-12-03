import { Clock, X } from 'lucide-react';
import { Order } from '../types/store';
import { formatLkr } from '../utils/storage';
import { RedeemSuccessCard } from './RedeemSuccessCard';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onGoToOrders: () => void;
  onNotify: (msg: string) => void;
}

export function OrderSuccessModal({
  order,
  onClose,
  onGoToOrders,
  onNotify,
}: OrderSuccessModalProps) {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-result-title"
    >
      <div className="w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#0C1018] border border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex items-center justify-between gap-4">
          <h2 id="order-result-title" className="font-display text-lg font-bold text-white">
            {order.status === 'approved' ? 'Order Complete & Code Ready' : 'Order Submitted for Verification'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order summary"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {order.status === 'approved' ? (
            <RedeemSuccessCard order={order} onNotify={onNotify} />
          ) : (
            <div className="rounded-2xl bg-[#10141E] border border-amber-500/35 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    Pending eZ Cash Verification
                  </p>
                  <h3 className="font-display text-lg font-bold text-white mt-0.5">
                    {order.productTitle} · Qty: {order.quantity}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Your eZ Cash reference (<span className="font-mono text-slate-200">{order.ezCashRef}</span>) has been queued. Once verified by our admin team, your redeem code and PNG receipt will unlock in My Orders.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-[#090B10] border border-slate-800 px-4 py-3">
                  <p className="text-xs text-slate-400">Order ID</p>
                  <p className="font-mono text-sm font-semibold text-white mt-1">{order.id}</p>
                </div>
                <div className="rounded-xl bg-[#090B10] border border-slate-800 px-4 py-3">
                  <p className="text-xs text-slate-400">
                    {order.category === 'freefire' ? 'Game ID (UID)' : 'Email Address'}
                  </p>
                  <p className="font-mono text-sm font-semibold text-white mt-1 truncate">
                    {order.category === 'freefire' ? order.playerUid : order.recipientEmail}
                  </p>
                </div>
                <div className="rounded-xl bg-[#090B10] border border-slate-800 px-4 py-3">
                  <p className="text-xs text-slate-400">Order Price (LKR)</p>
                  <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                    {formatLkr(order.totalPriceLkr)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToOrders();
              }}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              View in My Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
