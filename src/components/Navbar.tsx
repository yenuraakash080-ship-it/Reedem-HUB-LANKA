import { BookOpen, LogOut, ReceiptText, ShieldCheck, Store } from 'lucide-react';
import { ActiveTab, UserProfile } from '../types/store';
import { isAdminUser } from '../utils/storage';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  orderCount: number;
}

export function Navbar({
  activeTab,
  onSelectTab,
  user,
  onOpenAuth,
  onSignOut,
  orderCount,
}: NavbarProps) {
  const adminAllowed = isAdminUser(user);

  const navLinkClass = (tab: ActiveTab) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      activeTab === tab
        ? 'text-white border-blue-500'
        : 'text-slate-400 border-transparent hover:text-slate-100'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-[#090B10]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('store')}
            className="font-display text-lg md:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
          >
            Redeem Hub Lanka
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            <button
              type="button"
              onClick={() => onSelectTab('store')}
              className={navLinkClass('store')}
            >
              Store
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('orders')}
              className={navLinkClass('orders')}
            >
              My Orders{orderCount > 0 ? ` (${orderCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('guide')}
              className={navLinkClass('guide')}
            >
              Redeem Guide
            </button>
            {adminAllowed && (
              <button
                type="button"
                onClick={() => onSelectTab('admin')}
                className={navLinkClass('admin')}
              >
                Admin Panel
              </button>
            )}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex items-center gap-2 text-right">
                  <span className="text-xs font-medium text-slate-200 max-w-[140px] truncate">
                    {user.name}
                  </span>
                </div>
                <span
                  title={user.email}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-white text-xs font-semibold flex items-center justify-center shrink-0"
                >
                  {user.avatarInitials}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-700/80 bg-[#111622] hover:bg-slate-800 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#0D111A]/95 backdrop-blur-md border-t border-slate-800/90"
      >
        <div
          className={`grid h-full ${
            adminAllowed ? 'grid-cols-4' : 'grid-cols-3'
          } items-center`}
        >
          <button
            type="button"
            onClick={() => onSelectTab('store')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
              activeTab === 'store' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <Store className="w-5 h-5" />
            <span className="text-[11px] font-medium">Store</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('orders')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
              activeTab === 'orders' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <ReceiptText className="w-5 h-5" />
            <span className="text-[11px] font-medium">
              Orders{orderCount > 0 ? ` (${orderCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('guide')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
              activeTab === 'guide' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[11px] font-medium">Redeem</span>
          </button>

          {adminAllowed && (
            <button
              type="button"
              onClick={() => onSelectTab('admin')}
              className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
                activeTab === 'admin' ? 'text-violet-400' : 'text-slate-400'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[11px] font-medium">Admin</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}
