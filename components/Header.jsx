import { Menu, UserPlus, LogOut } from 'lucide-react';

const TAB_LABELS = {
  overview: 'Overview & Seat Map',
  attendees: 'Attendees & Login Ledger',
  reservations: 'My Reservations',
};

export function Header({ activeTab, user, onOpenMobile, onOpenAuth, onLogout }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
            SeatLedger
          </span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display truncate text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
            {TAB_LABELS[activeTab] || 'Overview'}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {user ? (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Register or Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
