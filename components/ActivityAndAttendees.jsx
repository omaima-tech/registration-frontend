import { useMemo, useState } from 'react';
import { Download, Search, UserPlus } from 'lucide-react';

function formatTimestamp(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const EVENT_LABELS = {
  register: 'Registered',
  login: 'Signed In',
  logout: 'Signed Out',
  book: 'Booked Seat',
  cancel: 'Released Seat',
};

export function ActivityAndAttendees({ attendees, recentActivity, onOpenAuth }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredAttendees = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendees.filter((person) => {
      if (filter === 'online' && !person.isLoggedIn) return false;
      if (filter === 'booked' && person.seatCount === 0) return false;
      if (!q) return true;
      return (
        person.name.toLowerCase().includes(q) ||
        person.organization.toLowerCase().includes(q) ||
        person.bookedSeats.some((s) => s.code.toLowerCase().includes(q))
      );
    });
  }, [attendees, query, filter]);

  const handleExportCsv = () => {
    const headers = ['Name', 'Organization', 'Status', 'Total Logins', 'Booked Seats', 'Last Login'];
    const rows = filteredAttendees.map((p) => [
      p.name,
      p.organization,
      p.isLoggedIn ? 'Signed in' : 'Signed out',
      p.loginCount,
      p.bookedSeats.map((s) => s.code).join(' '),
      p.lastLoginAt || '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'seatledger-attendees.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="xl:col-span-8 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Registered Attendees &amp; Login Counts
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Live ledger of every registered user, login count, active status, and booked seats.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {[
                { id: 'all', label: 'All' },
                { id: 'online', label: 'Logged In' },
                { id: 'booked', label: 'With Seats' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    filter === item.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {filteredAttendees.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}
          </div>
        </div>

        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, company, or seat code (e.g. A1)..."
              aria-label="Search attendees"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
            />
          </div>
        </div>

        {attendees.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No attendees registered yet
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Once users register and sign in, their login counts, session states, and booked seats appear here automatically.
            </p>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Register First Attendee</span>
            </button>
          </div>
        ) : filteredAttendees.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No attendees match your current search or filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                  <th className="px-4 py-3 sm:px-5">Attendee</th>
                  <th className="px-4 py-3">Session</th>
                  <th className="px-4 py-3 text-right">Logins</th>
                  <th className="px-4 py-3">Booked Seats</th>
                  <th className="px-4 py-3 text-right sm:px-5">Last Login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredAttendees.map((person) => (
                  <tr
                    key={person.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 sm:px-5">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {person.name}
                      </div>
                      {person.organization && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {person.organization}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${
                          person.isLoggedIn
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {person.isLoggedIn ? 'Signed in' : 'Signed out'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {person.loginCount}
                    </td>
                    <td className="px-4 py-3">
                      {person.bookedSeats.length > 0 ? (
                        <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                          {person.bookedSeats.map((s) => s.code).join(', ')}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-500">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 sm:px-5 whitespace-nowrap">
                      {formatTimestamp(person.lastLoginAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="xl:col-span-4 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800 sm:p-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Recent Activity
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Real-time log of registrations, logins, and seat reservations.
          </p>
        </div>

        {recentActivity.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No registration or booking events recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[520px] overflow-y-auto">
            {recentActivity.map((event) => (
              <li key={event.id} className="px-4 py-3 sm:px-5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {event.userName}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                    {formatTimestamp(event.createdAt)}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {EVENT_LABELS[event.eventType] || event.eventType}
                  </span>
                  {event.details ? ` · ${event.details}` : ''}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
