import { useState } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, Moon, Sun } from 'lucide-react';

export function AuthGate({
  stats,
  loadingStats,
  darkMode,
  onToggleDarkMode,
  onAuthenticate,
}) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await onAuthenticate(mode, {
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim(),
        password,
      });
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const summaryMetrics = [
    { label: 'Registered Users', value: stats.totalRegistered },
    { label: 'Total Logins', value: stats.totalLogins },
    { label: 'Logged In Now', value: stats.activeLoggedIn },
    { label: 'Seats Available', value: `${stats.availableSeats}/${stats.totalSeats}` },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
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
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
            SeatLedger
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {darkMode ? (
            <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{darkMode ? 'Light' : 'Dark'}</span>
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="grid w-full grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12"
        >
          <section className="flex flex-col justify-between space-y-8 lg:col-span-6">
            <div>
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                Auditorium Registration Portal
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance dark:text-slate-100 sm:text-4xl lg:text-5xl">
                Sign in or register to reserve your seat.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Create an attendee account or sign in to access the interactive 60-seat auditorium map, view live login and registration totals, and manage your reservations.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {summaryMetrics.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.label}
                    </p>
                    {loadingStats ? (
                      <div className="mt-2 h-7 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                    ) : (
                      <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                        {item.value}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {stats.tierBreakdown.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {stats.tierBreakdown.map((tier) => (
                    <span key={tier.tier} className="tabular-nums">
                      <strong className="font-semibold text-slate-800 dark:text-slate-200">
                        {tier.tier}
                      </strong>{' '}
                      ${tier.price} · {tier.available} open
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="flex items-center lg:col-span-6">
            <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => handleModeChange('login')}
                  className={`rounded-md py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('register')}
                  className={`rounded-md py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Register
                </button>
              </div>

              <div className="mt-6">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {mode === 'login' ? 'Welcome back' : 'Create your attendee account'}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {mode === 'login'
                    ? 'Enter your email and password to open the seat booking portal.'
                    : 'Fill in your details below to register and enter the seat booking portal.'}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {mode === 'register' && (
                  <>
                    <div>
                      <label
                        htmlFor="gate-name"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                      >
                        Full Name
                      </label>
                      <input
                        id="gate-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ayesha Khan"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="gate-org"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                      >
                        Company or Team <span className="text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="gate-org"
                        type="text"
                        maxLength={80}
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Northstar Labs"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="gate-email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="gate-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ayesha@example.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gate-password"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="gate-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? mode === 'register'
                      ? 'Creating Account...'
                      : 'Signing In...'
                    : mode === 'register'
                      ? 'Register & Continue'
                      : 'Sign In & Continue'}
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
                {mode === 'login' ? (
                  <>
                    New attendee?{' '}
                    <button
                      type="button"
                      onClick={() => handleModeChange('register')}
                      className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Register an account
                    </button>
                  </>
                ) : (
                  <>
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => handleModeChange('login')}
                      className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Sign in here
                    </button>
                  </>
                )}
              </p>
            </div>
          </section>
        </motion.div>
      </main>
    </div>
  );
}
