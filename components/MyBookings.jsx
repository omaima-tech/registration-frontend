import { Ticket, LogIn } from 'lucide-react';

export function MyBookings({
  user,
  mySeats,
  busySeatCode,
  onReleaseSeat,
  onReleaseAll,
  onGoToSeatMap,
  onOpenAuth,
}) {
  if (!user) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900 sm:p-12">
        <LogIn className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-700" aria-hidden="true" />
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Sign in to manage your reservations
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Create an attendee account or sign in to view your booked seats, download reservation summaries, or release seats.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Register Account
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const totalSpent = mySeats.reduce((sum, s) => sum + Number(s.price), 0);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {user.name}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {user.email}
              {user.organization ? ` · ${user.organization}` : ''}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{user.loginCount} total logins</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Reserved Total</p>
              <p className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                ${totalSpent}
              </p>
            </div>
            {mySeats.length > 1 && (
              <button
                type="button"
                disabled={Boolean(busySeatCode)}
                onClick={onReleaseAll}
                className="rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40 whitespace-nowrap"
              >
                Release All ({mySeats.length})
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800 sm:p-5">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Booked Seats ({mySeats.length})
          </h3>
          <button
            type="button"
            onClick={onGoToSeatMap}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 whitespace-nowrap"
          >
            Book More Seats
          </button>
        </div>

        {mySeats.length === 0 ? (
          <div className="p-10 text-center">
            <Ticket className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-700" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
              You have not booked any seats yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Head to the Auditorium Seat Map to pick available VIP, Executive, or Standard seats.
            </p>
            <button
              type="button"
              onClick={onGoToSeatMap}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Browse Available Seats
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {mySeats.map((seat) => (
              <li
                key={seat.code}
                className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      {seat.code}
                    </span>
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      {seat.tier} · Row {seat.rowLabel}, Seat {seat.seatNumber}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-400">
                    Booked {seat.bookedAt ? new Date(seat.bookedAt).toLocaleString() : ''}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    ${seat.price}
                  </span>
                  <button
                    type="button"
                    disabled={busySeatCode === seat.code}
                    onClick={() => onReleaseSeat(seat.code)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 whitespace-nowrap"
                  >
                    {busySeatCode === seat.code ? 'Releasing...' : 'Release Seat'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
