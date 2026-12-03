import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CheckoutModal } from './components/CheckoutModal';
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { HeroSection } from './components/HeroSection';
import { MyOrdersView } from './components/MyOrdersView';
import { Navbar } from './components/Navbar';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { ProductCatalog } from './components/ProductCatalog';
import { RedeemGuideSection } from './components/RedeemGuideSection';
import {
  ActiveTab,
  EZ_CASH_NUMBER,
  Order,
  PlayRegion,
  Product,
  ProductCategory,
  ProductRegion,
  StockInventory,
  UserProfile,
} from './types/store';
import {
  DEFAULT_DEMO_ACCOUNTS,
  INITIAL_PRODUCTS,
  INITIAL_SEED_ORDERS,
  INITIAL_STOCK,
  STORAGE_KEYS,
  generateOrderId,
  generateVoucherCode,
  isAdminUser,
  loadFromStorage,
  saveToStorage,
} from './utils/storage';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() =>
    loadFromStorage<UserProfile | null>(STORAGE_KEYS.USER, null)
  );
  const [recentAccounts, setRecentAccounts] = useState<UserProfile[]>(() =>
    loadFromStorage<UserProfile[]>(STORAGE_KEYS.RECENT_ACCOUNTS, DEFAULT_DEMO_ACCOUNTS)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_SEED_ORDERS)
  );
  const [stock, setStock] = useState<StockInventory>(() =>
    loadFromStorage<StockInventory>(STORAGE_KEYS.STOCK, INITIAL_STOCK)
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('store');
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('freefire');
  const [playRegion, setPlayRegion] = useState<PlayRegion>('US');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<{
    product: Product;
    region: ProductRegion;
  } | null>(null);
  const [latestOrder, setLatestOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const adminAllowed = isAdminUser(user);

  // Persist core state in localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.USER, user);
  }, [user]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.RECENT_ACCOUNTS, recentAccounts);
  }, [recentAccounts]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
  }, [products]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.STOCK, stock);
  }, [stock]);

  // Strict route guard: never leave a non-admin user on the admin tab
  useEffect(() => {
    if (activeTab === 'admin' && !adminAllowed) {
      setActiveTab('store');
    }
  }, [activeTab, adminAllowed]);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const handleSelectTab = (tab: ActiveTab) => {
    if (tab === 'admin' && !adminAllowed) {
      setActiveTab('store');
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = (profile: UserProfile) => {
    setUser(profile);
    setRecentAccounts((prev) => {
      const filtered = prev.filter(
        (acc) => acc.email.toLowerCase() !== profile.email.toLowerCase()
      );
      return [profile, ...filtered].slice(0, 4);
    });
    notify(`Signed in as ${profile.email}`);
  };

  const handleSignOut = () => {
    setUser(null);
    if (activeTab === 'admin') {
      setActiveTab('store');
    }
    notify('Signed out.');
  };

  const handleBuyNow = (product: Product, region: ProductRegion) => {
    setCheckoutTarget({ product, region });
  };

  const handleSubmitOrder = (payload: {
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
  }): Order => {
    const now = new Date().toISOString();
    const assignedCodes: string[] = [];

    if (payload.instantRelease) {
      const currentPool = [...(stock[payload.product.id] || [])];
      for (let i = 0; i < payload.quantity; i += 1) {
        if (currentPool.length > 0) {
          const popped = currentPool.shift()!;
          assignedCodes.push(popped);
        } else {
          assignedCodes.push(
            generateVoucherCode(payload.product.category, payload.region)
          );
        }
      }
      setStock((prev) => ({
        ...prev,
        [payload.product.id]: currentPool,
      }));
    }

    const newOrder: Order = {
      id: generateOrderId(),
      productId: payload.product.id,
      productTitle: payload.product.title,
      category: payload.product.category,
      region: payload.region,
      quantity: payload.quantity,
      unitPriceLkr: payload.product.priceLkr,
      totalPriceLkr: payload.product.priceLkr * payload.quantity,
      playerUid: payload.playerUid,
      recipientEmail: payload.recipientEmail,
      buyerName: payload.buyerName,
      buyerEmail: payload.buyerEmail,
      whatsappNumber: payload.whatsappNumber,
      ezCashRef: payload.ezCashRef,
      screenshotDataUrl: payload.screenshotDataUrl,
      status: payload.instantRelease ? 'approved' : 'pending',
      redeemCodes: assignedCodes,
      createdAt: now,
      updatedAt: now,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCheckoutTarget(null);
    setLatestOrder(newOrder);
    return newOrder;
  };

  // Admin handlers (strictly guarded)
  const handleApproveOrder = (orderId: string, codes: string[]) => {
    if (!adminAllowed) return;
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    // Remove used codes from stock if they existed in stock
    setStock((prev) => {
      const currentPool = prev[targetOrder.productId] || [];
      const updatedPool = currentPool.filter((c) => !codes.includes(c));
      return {
        ...prev,
        [targetOrder.productId]: updatedPool,
      };
    });

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'approved',
              redeemCodes: codes,
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    notify(`Order ${orderId} approved and redeem code released.`);
  };

  const handleRejectOrder = (orderId: string, reason: string) => {
    if (!adminAllowed) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'rejected',
              adminNote: reason,
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    notify(`Order ${orderId} marked as rejected.`);
  };

  const handleAddStockCodes = (productId: string, newCodes: string[]) => {
    if (!adminAllowed) return;
    setStock((prev) => ({
      ...prev,
      [productId]: [...(prev[productId] || []), ...newCodes],
    }));
    notify(`Added ${newCodes.length} redeem code(s) to stock.`);
  };

  const handleRemoveStockCode = (productId: string, codeIndex: number) => {
    if (!adminAllowed) return;
    setStock((prev) => {
      const next = [...(prev[productId] || [])];
      next.splice(codeIndex, 1);
      return {
        ...prev,
        [productId]: next,
      };
    });
    notify('Removed code from stock.');
  };

  const handleUpdatePrice = (productId: string, newPriceLkr: number) => {
    if (!adminAllowed) return;
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, priceLkr: newPriceLkr } : p))
    );
    notify(`Updated price to LKR ${newPriceLkr.toLocaleString('en-LK')}.`);
  };

  // Filter My Orders to show current user's orders & local guest orders (hide unrelated seeded customer samples)
  const myOrders = useMemo(() => {
    const seededIds = new Set(INITIAL_SEED_ORDERS.map((s) => s.id));
    if (user) {
      const emailLower = user.email.toLowerCase();
      return orders.filter(
        (o) =>
          o.buyerEmail.toLowerCase() === emailLower ||
          o.recipientEmail?.toLowerCase() === emailLower ||
          (o.buyerEmail === 'guest@redeemhub.lk' && !seededIds.has(o.id))
      );
    }
    return orders.filter((o) => !seededIds.has(o.id));
  }, [orders, user]);

  return (
    <div className="min-h-screen bg-[#090B10] text-slate-100 flex flex-col pb-16 md:pb-0">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
        orderCount={myOrders.length}
      />

      <main className="flex-1">
        {activeTab === 'store' && (
          <>
            <HeroSection
              onExploreStore={() => {
                const el = document.getElementById('catalog');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
            <ProductCatalog
              products={products}
              stock={stock}
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              playRegion={playRegion}
              onChangePlayRegion={setPlayRegion}
              onBuyNow={handleBuyNow}
            />
            <RedeemGuideSection onNotify={notify} />
          </>
        )}

        {activeTab === 'orders' && (
          <MyOrdersView
            orders={myOrders}
            user={user}
            onBrowseStore={() => handleSelectTab('store')}
            onOpenAuth={() => setAuthModalOpen(true)}
            onNotify={notify}
          />
        )}

        {activeTab === 'guide' && <RedeemGuideSection onNotify={notify} />}

        {activeTab === 'admin' && adminAllowed && (
          <AdminPanel
            user={user}
            products={products}
            orders={orders}
            stock={stock}
            onApproveOrder={handleApproveOrder}
            onRejectOrder={handleRejectOrder}
            onAddStockCodes={handleAddStockCodes}
            onRemoveStockCode={handleRemoveStockCode}
            onUpdatePrice={handleUpdatePrice}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-8 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Redeem Hub Lanka · Sri Lanka Digital Gaming Storefront
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>eZ Cash Official: {EZ_CASH_NUMBER}</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://reward.ff.garena.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Garena Redeem
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://play.google.com/redeem"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Google Play Redeem
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <GoogleAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        recentAccounts={recentAccounts}
        onSignIn={handleSignIn}
      />

      <CheckoutModal
        key={checkoutTarget ? `${checkoutTarget.product.id}-${checkoutTarget.region}` : 'closed'}
        product={checkoutTarget?.product || null}
        region={checkoutTarget?.region || 'Global'}
        user={user}
        onClose={() => setCheckoutTarget(null)}
        onSubmitOrder={handleSubmitOrder}
        onNotify={notify}
      />

      <OrderSuccessModal
        order={latestOrder}
        onClose={() => setLatestOrder(null)}
        onGoToOrders={() => handleSelectTab('orders')}
        onNotify={notify}
      />

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-xl bg-[#161C2A] border border-blue-500/45 px-4 py-3 text-xs sm:text-sm font-medium text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
