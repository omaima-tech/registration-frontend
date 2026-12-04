import { CheckCircle2, Ticket, Trash2 } from 'lucide-react';

export function BookingPanel({
  selectedSeats,
  stats,
  user,
  bookingBusy,
  bookingFeedback,
  onClearSelection,
  onRemoveSeat,
  onConfirmBooking,
  onOpenAuth,
}) {
  const totalAmount = selectedSeats.reduce((sum, s) => sum + Number(s.price), 0);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Seat Reservation
          </h2>
          {selectedSeats.length > 0 && (
            <button
              type="button"
              onClick={onClearSelection}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap"
            >
              Clear ({selectedSeats.length})
            </button>
          )}
        </div>

        {bookingFeedback && (
          <div
            role="status"
            className={`mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm ${
              bookingFeedback.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300'
            }`}
          >
            {bookingFeedback.type === 'success' && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{bookingFeedback.message}</span>
          </div>
        )}

        {selectedSeats.length === 0 ? (
          <div className="py-8 text-center">
            <Ticket className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-700" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
              No seats selected
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tap any available seat on the auditorium map to begin your booking (up to 8 seats).
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {selectedSeats.map((seat) => (
                <li key={seat.code} className="flex items-center justify-between py-2.5 text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                      {seat.code}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {seat.tier} · Row {seat.rowLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      ${seat.price}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveSeat(seat.code)}
                      className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      aria-label={`Remove seat ${seat.code}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3.5 dark:border-slate-800">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Total ({selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'})
              </span>
              <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                ${totalAmount}
              </span>
            </div>

            {user ? (
              <button
                type="button"
                disabled={bookingBusy}
                onClick={onConfirmBooking}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bookingBusy ? 'Confirming Reservation...' : `Confirm Booking (${selectedSeats.length})`}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Register or Sign In to Book
              </button>
            )}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Capacity by Tier
          </h3>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            ${stats.totalRevenue} booked
          </span>
        </div>

        <div className="mt-4 space-y-3.5">
          {stats.tierBreakdown.map((tier) => {
            const pct = tier.total > 0 ? Math.round((tier.booked / tier.total) * 100) : 0;
            return (
              <div key={tier.tier}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {tier.tier} <span className="text-slate-400">(${tier.price})</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {tier.booked}/{tier.total} booked · {tier.available} left
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
