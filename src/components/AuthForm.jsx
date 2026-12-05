import { useState } from 'react';
import { signIn, signUp } from '../api/auth';

export default function AuthForm() {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  const isSignUp = mode === 'signup';

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);

    try {
      if (isSignUp) {
        const { session } = await signUp(email, password, username);
        if (session) {
          // Signed in immediately (email confirmation disabled).
          setInfo('Account created and signed in.');
        } else {
          setInfo(
            'Account created. Check your email to confirm, then sign in. ' +
              'For local testing you can disable email confirmation in Supabase Auth settings.'
          );
        }
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card auth-card" onSubmit={handleSubmit}>
      <h2>{isSignUp ? 'Create an account' : 'Sign in'}</h2>
      <p className="muted">
        Journeys are private: Supabase Row-Level Security only allows you to insert and read
        your own rows, so you must be signed in.
      </p>

      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      {isSignUp && (
        <>
          <label htmlFor="username">Username (optional)</label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="cyclist"
          />
        </>
      )}

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        minLength={6}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      <button type="submit" disabled={busy}>
        {busy ? 'Please wait…' : isSignUp ? 'Sign up' : 'Sign in'}
      </button>

      <button
        type="button"
        className="link-button"
        onClick={() => {
          setMode(isSignUp ? 'signin' : 'signup');
          setError(null);
          setInfo(null);
        }}
      >
        {isSignUp ? 'Already have an account? Sign in' : 'No account? Sign up'}
      </button>

      {error && <p className="error">{error}</p>}
      {info && <p className="info">{info}</p>}
    </form>
  );
}
