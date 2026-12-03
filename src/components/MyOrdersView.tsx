import { Clock, ReceiptText, XCircle } from 'lucide-react';
import { Order, UserProfile } from '../types/store';
import { formatLkr } from '../utils/storage';
import { RedeemSuccessCard } from './RedeemSuccessCard';

interface MyOrdersViewProps {
  orders: Order[];
  user: UserProfile | null;
  onBrowseStore: () => void;
  onOpenAuth: () => void;
  onNotify: (msg: string) => void;
}

export function MyOrdersView({
  orders,
  user,
  onBrowseStore,
  onOpenAuth,
  onNotify,
}: MyOrdersViewProps) {
  return (
    <section className="py-8 md:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              My Orders &amp; Redeem Receipts
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {user
                ? `Signed in as ${user.email} · Copy codes, download PNG receipts, or open official portals`
                : 'Showing orders saved on this device · Sign in with Google to sync your profile'}
            </p>
          </div>

          {!user && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[#10141E] border border-slate-800 p-8 sm:p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center mx-auto">
              <ReceiptText className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                No orders yet
              </h3>
              <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
                Purchase a Free Fire Diamond Voucher or Google Play Gift Card using eZ Cash to view your redeem code and downloadable receipt here.
              </p>
            </div>
            <button
              type="button"
              onClick={onBrowseStore}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Browse Storefront
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              if (order.status === 'approved') {
                return (
                  <RedeemSuccessCard
                    key={order.id}
                    order={order}
                    onNotify={onNotify}
                  />
                );
              }

              const isFreeFire = order.category === 'freefire';
              const isRejected = order.status === 'rejected';

              return (
                <div
                  key={order.id}
                  className={`rounded-2xl bg-[#10141E] border p-5 sm:p-6 space-y-4 ${
                    isRejected ? 'border-rose-500/35' : 'border-amber-500/35'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          isRejected
                            ? 'bg-rose-500/15 border-rose-500/30'
                            : 'bg-amber-500/15 border-amber-500/30'
                        }`}
                      >
                        {isRejected ? (
                          <XCircle className="w-5 h-5 text-rose-400" />
                        ) : (
                          <Clock className="w-5 h-5 text-amber-400" />
                        )}
                      </div>
                      <div>
                        <p
                          className={`text-xs font-medium ${
                            isRejected ? 'text-rose-400' : 'text-amber-400'
                          }`}
                        >
                          {isRejected
                            ? 'Order Declined'
                            : 'Pending eZ Cash Verification'}
                        </p>
                        <h3 className="font-display text-lg font-bold text-white mt-0.5">
                          {order.productTitle}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Order {order.id} · Region: {order.region} · eZ Cash Ref:{' '}
                          <span className="font-mono text-slate-200">{order.ezCashRef}</span>
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono text-slate-400">
                      {new Date(order.createdAt).toLocaleString('en-LK', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl bg-[#090B10] border border-slate-800 px-4 py-3">
                      <p className="text-xs text-slate-400">
                        {isFreeFire ? 'Game ID (UID)' : 'Email Address'}
                      </p>
                      <p className="font-mono text-sm font-semibold text-white mt-1 truncate">
                        {isFreeFire
                          ? order.playerUid || 'N/A'
                          : order.recipientEmail || order.buyerEmail}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#090B10] border border-slate-800 px-4 py-3">
                      <p className="text-xs text-slate-400">Order Price (LKR)</p>
                      <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                        {formatLkr(order.totalPriceLkr)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#090B10] border border-slate-800 px-4 py-3">
                      <p className="text-xs text-slate-400">Order Count / Quantity</p>
                      <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                        Qty: {order.quantity}
                      </p>
                    </div>
                  </div>

                  {isRejected && order.adminNote && (
                    <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3.5 py-2.5">
                      Note: {order.adminNote}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
