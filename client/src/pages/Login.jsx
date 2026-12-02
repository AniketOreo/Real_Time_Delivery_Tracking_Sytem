import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthSide from './AuthSide';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'customer') navigate('/customer/history');
      else if (user.role === 'agent') navigate('/agent');
      else navigate('/admin/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth">
      <AuthSide
        title="Every delivery, accounted for."
        body="Sign in to track orders, run your delivery route, or manage the fleet."
      />
      <main className="auth-main">
        <form onSubmit={handleSubmit} className="auth-card">
          <h1>Log in</h1>
          <p>Welcome back. Enter your details to continue.</p>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required autoFocus value={form.email}
              placeholder="you@company.com"
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {error && <div className="error-text" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
          <button type="submit" className="btn btn-dark btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Log in'}
          </button>
          <div className="switch">No account? <Link to="/register">Create one</Link></div>
        </form>
      </main>
    </div>
  );
}
