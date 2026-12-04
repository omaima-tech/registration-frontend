import { useMemo, useState } from 'react';
import { Check, Lock } from 'lucide-react';

const ROW_ORDER = ['A', 'B', 'C', 'D', 'E'];

const TIER_FILTERS = [
  { id: 'ALL', label: 'All Tiers' },
  { id: 'VIP', label: 'VIP · $120' },
  { id: 'Executive', label: 'Executive · $75' },
  { id: 'Standard', label: 'Standard · $45' },
];

export function SeatMap({ seats, selectedCodes, onToggleSeat, loading }) {
  const [tierFilter, setTierFilter] = useState('ALL');
  const [inspectedSeat, setInspectedSeat] = useState(null);

  const groupedRows = useMemo(() => {
    const map = new Map();
    for (const row of ROW_ORDER) {
      map.set(row, []);
    }
    for (const seat of seats) {
      if (!map.has(seat.rowLabel)) map.set(seat.rowLabel, []);
      map.get(seat.rowLabel).push(seat);
    }
    return ROW_ORDER.map((row) => {
      const rowSeats = map.get(row) || [];
      return {
        row,
        tier: rowSeats[0]?.tier || '',
        price: rowSeats[0]?.price || 0,
        left: rowSeats.filter((s) => s.seatNumber <= 6),
        right: rowSeats.filter((s) => s.seatNumber > 6),
      };
    });
  }, [seats]);

  const selectedSet = useMemo(() => new Set(selectedCodes), [selectedCodes]);

  const handleSeatClick = (seat) => {
    setInspectedSeat(seat);
    if (seat.status === 'available') {
      onToggleSeat(seat.code);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Auditorium Seat Map
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Select available seats to reserve, or click any booked seat to view attendee details.
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
          role="tablist"
          aria-label="Filter seats by tier"
        >
          {TIER_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={tierFilter === filter.id}
              onClick={() => setTierFilter(filter.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tierFilter === filter.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <div className="mx-auto max-w-xl text-center">
          <svg
            viewBox="0 0 400 26"
            className="mx-auto h-6 w-full max-w-md text-slate-300 dark:text-slate-700"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 22 C110 4, 290 4, 388 22"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
            Main Stage · Front Orientation
          </p>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            {ROW_ORDER.map((r) => (
              <div key={r} className="h-11 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto pb-2">
            <div className="min-w-[600px] space-y-2.5">
              {groupedRows.map(({ row, tier, price, left, right }) => {
                const dimmed = tierFilter !== 'ALL' && tier !== tierFilter;
                return (
                  <div
                    key={row}
                    className={`flex items-center justify-between gap-3 transition-opacity duration-150 ${
                      dimmed ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <div className="w-24 shrink-0">
                      <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Row {row}
                      </span>
                      <span className="ml-1.5 text-xs text-slate-400 dark:text-slate-500">
                        {tier}
                      </span>
                    </div>

                    <div className="flex flex-1 items-center justify-center gap-4">
                      <div className="grid grid-cols-6 gap-1.5">
                        {left.map((seat) => (
                          <SeatButton
                            key={seat.code}
                            seat={seat}
                            isSelected={selectedSet.has(seat.code)}
                            isInspected={inspectedSeat?.code === seat.code}
                            onClick={() => handleSeatClick(seat)}
                          />
                        ))}
                      </div>

                      <div className="w-4 shrink-0 text-center text-[10px] font-mono text-slate-300 dark:text-slate-700" aria-hidden="true">
                        |
                      </div>

                      <div className="grid grid-cols-6 gap-1.5">
                        {right.map((seat) => (
                          <SeatButton
                            key={seat.code}
                            seat={seat}
                            isSelected={selectedSet.has(seat.code)}
                            isInspected={inspectedSeat?.code === seat.code}
                            onClick={() => handleSeatClick(seat)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="w-12 shrink-0 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      ${price}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800" />
              <span>Available</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-blue-600 text-white">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              <span>Selected</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              <span>Your Booking</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500">
                <Lock className="h-3 w-3" aria-hidden="true" />
              </span>
              <span>Booked</span>
            </span>
          </div>

          {inspectedSeat && (
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {inspectedSeat.code}
              </span>
              <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
              <span>{inspectedSeat.tier} (${inspectedSeat.price})</span>
              <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
              {inspectedSeat.status === 'booked' ? (
                <span>
                  Booked by{' '}
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">
                    {inspectedSeat.bookedByName || 'Attendee'}
                  </strong>
                  {inspectedSeat.bookedByOrg ? ` (${inspectedSeat.bookedByOrg})` : ''}
                </span>
              ) : (
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">Available</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SeatButton({ seat, isSelected, isInspected, onClick }) {
  const isBooked = seat.status === 'booked';
  const isMine = seat.isMine;

  let stateClasses =
    'border-slate-300 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-300';

  if (isSelected) {
    stateClasses =
      'border-blue-600 bg-blue-600 text-white shadow-xs hover:bg-blue-700 dark:border-blue-500 dark:bg-blue-600';
  } else if (isMine) {
    stateClasses =
      'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300';
  } else if (isBooked) {
    stateClasses =
      'border-slate-200 bg-slate-100 text-slate-400 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-500';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`Seat ${seat.code}, ${seat.tier}, $${seat.price}, ${
        isBooked
          ? isMine
            ? 'booked by you'
            : `booked by ${seat.bookedByName || 'attendee'}`
          : isSelected
            ? 'selected'
            : 'available'
      }`}
      className={`relative flex h-10 w-10 items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${stateClasses} ${
        isInspected ? 'ring-2 ring-slate-900/20 dark:ring-white/25' : ''
      }`}
    >
      <span>{seat.code}</span>
    </button>
  );
}
