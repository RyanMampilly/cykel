import { useEffect, useState } from 'react';
import { getSession, onAuthStateChange, signOut } from './api/auth';
import { getProfile } from './api/profiles';
import { listJourneys } from './api/journeys';
import AuthForm from './components/AuthForm';
import JourneyForm from './components/JourneyForm';
import JourneyList from './components/JourneyList';

export default function App() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const user = session?.user ?? null;

  // Track the auth session (supabase-js restores it from storage).
  useEffect(() => {
    let active = true;

    getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setReady(true);
    });

    const unsubscribe = onAuthStateChange((nextSession) => {
      setSession(nextSession);
      setReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Load profile + journeys whenever the signed-in user changes.
  useEffect(() => {
    if (!user) {
      setProfile(null);
      setJourneys([]);
      setLoading(false);
      return undefined;
    }

    let active = true;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [nextProfile, nextJourneys] = await Promise.all([
          getProfile(user.id),
          listJourneys(),
        ]);
        if (!active) return;
        setProfile(nextProfile);
        setJourneys(nextJourneys);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [user?.id]);

  async function refresh() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      setJourneys(await listJourneys());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleCreated(journey) {
    setJourneys((prev) => [journey, ...prev]);
  }

  if (!ready) {
    return (
      <main className="container">
        <p className="muted">Loading…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container">
        <header>
          <h1>Biking Journeys</h1>
          <p className="subtitle">Sign in to record distance, time, and speed.</p>
        </header>
        <AuthForm />
      </main>
    );
  }

  return (
    <main className="container">
      <header className="app-header">
        <div>
          <h1>Biking Journeys</h1>
          <p className="subtitle">Signed in as {profile?.username ?? user.email}</p>
        </div>
        <button type="button" className="secondary" onClick={() => signOut()}>
          Sign out
        </button>
      </header>

      <JourneyForm userId={user.id} profile={profile} onCreated={handleCreated} />

      {error && <p className="error">Could not load journeys: {error}</p>}

      <div className="list-header">
        <h2>Recorded journeys</h2>
        <button type="button" className="secondary" onClick={refresh} disabled={loading}>
          Refresh
        </button>
      </div>

      <JourneyList journeys={journeys} loading={loading} />
    </main>
  );
}
