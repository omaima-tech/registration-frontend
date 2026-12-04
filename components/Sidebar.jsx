import {
  CalendarCheck,
  LayoutGrid,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Users,
  X,
} from 'lucide-react';

export function Sidebar({
  activeTab,
  onSelectTab,
  stats,
  user,
  mySeatCount,
  darkMode,
  onToggleDarkMode,
  onOpenAuth,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const navItems = [
    {
      id: 'overview',
      label: 'Overview & Seats',
      icon: LayoutGrid,
      metric: `${stats.bookedSeats}/${stats.totalSeats}`,
    },
    {
      id: 'attendees',
      label: 'Attendees & Logins',
      icon: Users,
      metric: String(stats.totalRegistered),
    },
    {
      id: 'reservations',
      label: 'My Reservations',
      icon: CalendarCheck,
      metric: user ? String(mySeatCount) : null,
    },
  ];

  const handleNavClick = (id) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <svg
              className="h-6 w-6 shrink-0 text-blue-600 dark:text-blue-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" />
              <path d="M3 14a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4H3v-4Z" />
              <path d="M5 18v2" />
              <path d="M19 18v2" />
            </svg>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100">
              SeatLedger
            </span>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.metric !== null && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {item.metric}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 space-y-2 dark:border-slate-800">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              {darkMode ? (
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{darkMode ? 'Light Appearance' : 'Dark Appearance'}</span>
            </span>
          </button>

          {user ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user.name}
              </div>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user.email}
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="tabular-nums">Logins: {user.loginCount}</span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenAuth('register');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Register / Sign In</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
