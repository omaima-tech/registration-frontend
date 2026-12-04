export function KpiSummary({ stats, loading }) {
  const cards = [
    {
      label: 'Registered Users',
      value: stats.totalRegistered,
      detail: `${stats.uniqueBookers} with booked seats`,
    },
    {
      label: 'Total Logins',
      value: stats.totalLogins,
      detail: 'Cumulative sign-ins recorded',
    },
    {
      label: 'Logged In Now',
      value: stats.activeLoggedIn,
      detail: 'Active authenticated sessions',
    },
    {
      label: 'Seats Booked',
      value: `${stats.bookedSeats}/${stats.totalSeats}`,
      detail: `${stats.availableSeats} available · ${stats.occupancyPercent}% full`,
    },
  ];

  const tierColors = {
    VIP: 'bg-blue-600 dark:bg-blue-500',
    Executive: 'bg-emerald-600 dark:bg-emerald-500',
    Standard: 'bg-slate-600 dark:bg-slate-400',
  };

  return (
    <section aria-label="Live registration and booking metrics" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
              {card.label}
            </p>
            {loading ? (
              <div className="mt-2 h-8 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            ) : (
              <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100 sm:text-3xl">
                {card.value}
              </p>
            )}
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums dark:text-slate-400 truncate">
              {card.detail}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            Auditorium Occupancy ·{' '}
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {stats.occupancyPercent}%
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-4 text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.tierBreakdown.map((tier) => (
              <span key={tier.tier} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-xs ${tierColors[tier.tier] || 'bg-slate-400'}`} />
                <span>
                  {tier.tier}: <strong className="font-mono text-slate-800 dark:text-slate-200">{tier.booked}</strong>/{tier.total}
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          {stats.tierBreakdown.map((tier) => {
            const widthPct = stats.totalSeats > 0 ? (tier.booked / stats.totalSeats) * 100 : 0;
            if (widthPct <= 0) return null;
            return (
              <div
                key={tier.tier}
                className={`h-full transition-all duration-300 ${tierColors[tier.tier] || 'bg-blue-600'}`}
                style={{ width: `${widthPct}%` }}
                title={`${tier.tier}: ${tier.booked} booked`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
