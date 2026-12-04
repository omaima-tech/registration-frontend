import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, getStreamUrl, setAuthToken } from './api.js';
import { ActivityAndAttendees } from './components/ActivityAndAttendees.jsx';
import { AuthGate } from './components/AuthGate.jsx';
import { BookingPanel } from './components/BookingPanel.jsx';
import { Header } from './components/Header.jsx';
import { KpiSummary } from './components/KpiSummary.jsx';
import { MyBookings } from './components/MyBookings.jsx';
import { SeatMap } from './components/SeatMap.jsx';
import { Sidebar } from './components/Sidebar.jsx';

const INITIAL_STATS = {
  totalRegistered: 0,
  totalLogins: 0,
  activeLoggedIn: 0,
  uniqueBookers: 0,
  totalSeats: 60,
  bookedSeats: 0,
  availableSeats: 60,
  occupancyPercent: 0,
  totalRevenue: 0,
  tierBreakdown: [],
};

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [stats, setStats] = useState(INITIAL_STATS);
  const [seats, setSeats] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [user, setUser] = useState(null);
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState(null);
  const [busySeatCode, setBusySeatCode] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const refreshStatsOnly = useCallback(async () => {
    try {
      const data = await api.getStats();
      setStats(data.stats);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Unable to load venue statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshOverview = useCallback(async () => {
    try {
      const data = await api.getOverview();
      setStats(data.stats);
      setSeats(data.seats);
      setAttendees(data.attendees);
      setRecentActivity(data.recentActivity);
      setLoadError('');

      setSelectedCodes((prev) => {
        const availableSet = new Set(
          data.seats.filter((s) => s.status === 'available').map((s) => s.code),
        );
        return prev.filter((code) => availableSet.has(code));
      });
    } catch (err) {
      setLoadError(err.message || 'Unable to load registration and seat data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      refreshOverview();
    } else {
      refreshStatsOnly();
    }
  }, [user, refreshOverview, refreshStatsOnly]);

  useEffect(() => {
    const syncNow = () => {
      if (user) {
        refreshOverview();
      } else {
        refreshStatsOnly();
      }
    };

    const source = new EventSource(getStreamUrl());
    source.addEventListener('sync', syncNow);

    const interval = setInterval(syncNow, 15000);

    return () => {
      source.close();
      clearInterval(interval);
    };
  }, [user, refreshOverview, refreshStatsOnly]);

  const handleAuthenticate = async (mode, payload) => {
    const result =
      mode === 'register'
        ? await api.register(payload)
        : await api.login({ email: payload.email, password: payload.password });

    setAuthToken(result.token);
    setUser(result.user);
    setActiveTab('overview');
    setBookingFeedback(null);
    setLoading(true);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Clear local session state even if server session already expired
    } finally {
      setAuthToken(null);
      setUser(null);
      setSeats([]);
      setAttendees([]);
      setRecentActivity([]);
      setSelectedCodes([]);
      setBookingFeedback(null);
      setMobileMenuOpen(false);
      await refreshStatsOnly();
    }
  };

  const handleToggleSeat = (code) => {
    setBookingFeedback(null);
    setSelectedCodes((prev) => {
      if (prev.includes(code)) {
        return prev.filter((c) => c !== code);
      }
      if (prev.length >= 8) {
        setBookingFeedback({
          type: 'error',
          message: 'You can select up to 8 seats per reservation.',
        });
        return prev;
      }
      return [...prev, code];
    });
  };

  const selectedSeats = useMemo(() => {
    const selectedSet = new Set(selectedCodes);
    return seats.filter((s) => selectedSet.has(s.code) && s.status === 'available');
  }, [seats, selectedCodes]);

  const mySeats = useMemo(() => {
    if (!user) return [];
    return seats.filter((s) => s.status === 'booked' && s.isMine);
  }, [seats, user]);

  const handleConfirmBooking = async () => {
    if (selectedSeats.length === 0) return;
    setBookingBusy(true);
    setBookingFeedback(null);

    try {
      const codesToBook = selectedSeats.map((s) => s.code);
      const res = await api.bookSeats(codesToBook);
      setSelectedCodes([]);
      setBookingFeedback({
        type: 'success',
        message: `Booked ${res.booked.join(', ')} ($${res.totalAmount}).`,
      });
      await refreshOverview();
    } catch (err) {
      setBookingFeedback({
        type: 'error',
        message: err.message || 'Unable to confirm booking.',
      });
      await refreshOverview();
    } finally {
      setBookingBusy(false);
    }
  };

  const handleReleaseSeat = async (code) => {
    setBusySeatCode(code);
    try {
      await api.cancelSeats([code]);
      await refreshOverview();
    } catch (err) {
      setBookingFeedback({
        type: 'error',
        message: err.message || 'Unable to release seat.',
      });
    } finally {
      setBusySeatCode(null);
    }
  };

  const handleReleaseAll = async () => {
    if (mySeats.length === 0) return;
    setBusySeatCode(mySeats[0].code);
    try {
      await api.cancelSeats(mySeats.map((s) => s.code));
      await refreshOverview();
    } catch (err) {
      setBookingFeedback({
        type: 'error',
        message: err.message || 'Unable to release seats.',
      });
    } finally {
      setBusySeatCode(null);
    }
  };

  if (!user) {
    return (
      <AuthGate
        stats={stats}
        loadingStats={loading}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onAuthenticate={handleAuthenticate}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        stats={stats}
        user={user}
        mySeatCount={mySeats.length}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onOpenAuth={() => {}}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          user={user}
          onOpenMobile={() => setMobileMenuOpen(true)}
          onOpenAuth={() => {}}
          onLogout={handleLogout}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6">
          {loadError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={refreshOverview}
                className="font-semibold underline underline-offset-2"
              >
                Retry
              </button>
            </div>
          )}

          <KpiSummary stats={stats} loading={loading} />

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-8">
                <SeatMap
                  seats={seats}
                  selectedCodes={selectedCodes}
                  onToggleSeat={handleToggleSeat}
                  loading={loading}
                />
              </div>
              <div className="xl:col-span-4">
                <BookingPanel
                  selectedSeats={selectedSeats}
                  stats={stats}
                  user={user}
                  bookingBusy={bookingBusy}
                  bookingFeedback={bookingFeedback}
                  onClearSelection={() => setSelectedCodes([])}
                  onRemoveSeat={(code) =>
                    setSelectedCodes((prev) => prev.filter((c) => c !== code))
                  }
                  onConfirmBooking={handleConfirmBooking}
                  onOpenAuth={() => {}}
                />
              </div>
            </div>
          )}

          {activeTab === 'attendees' && (
            <ActivityAndAttendees
              attendees={attendees}
              recentActivity={recentActivity}
              onOpenAuth={() => {}}
            />
          )}

          {activeTab === 'reservations' && (
            <MyBookings
              user={user}
              mySeats={mySeats}
              busySeatCode={busySeatCode}
              onReleaseSeat={handleReleaseSeat}
              onReleaseAll={handleReleaseAll}
              onGoToSeatMap={() => setActiveTab('overview')}
              onOpenAuth={() => {}}
            />
          )}
        </main>
      </div>
    </div>
  );
}
