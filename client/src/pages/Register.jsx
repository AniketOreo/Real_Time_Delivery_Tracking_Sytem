import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import AuthSide from './AuthSide';

const ROLES = [
  { value: 'customer', label: 'Customer', icon: 'user' },
  { value: 'agent', label: 'Agent', icon: 'truck' },
  { value: 'admin', label: 'Admin', icon: 'shield' },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await register(form);
      if (user.role === 'customer') navigate('/customer/history');
      else if (user.role === 'agent') navigate('/agent');
      else navigate('/admin/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth">
      <AuthSide
        title="Set up in under a minute."
        body="Customers track orders live, agents get a clean job list, admins see the whole fleet."
      />
      <main className="auth-main">
        <form onSubmit={handleSubmit} className="auth-card">
          <h1>Create an account</h1>
          <p>Start shipping and tracking with ShipNest.</p>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" autoComplete="name" required autoFocus value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required value={form.email}
              placeholder="you@company.com"
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="new-password" required minLength={6} value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <span className="hint">At least 6 characters</span>
            </div>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" type="tel" autoComplete="tel" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <fieldset className="field" style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
            <legend style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-2)', marginBottom: 6, padding: 0 }}>Account type</legend>
            <div className="role-options">
              {ROLES.map((r) => (
                <label key={r.value}>
                  <input type="radio" name="role" value={r.value} checked={form.role === r.value}
                    onChange={(e) => setForm({ ...form, role: e.target.value })} />
                  <Icon name={r.icon} />
                  {r.label}
                </label>
              ))}
            </div>
            <span className="hint" style={{ marginTop: 6 }}>
              Demo only — role selection should be locked down before production.
            </span>
          </fieldset>
          {error && <div className="error-text" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
          <button type="submit" className="btn btn-dark btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
          <div className="switch">Already have an account? <Link to="/login">Log in</Link></div>
        </form>
      </main>
    </div>
  );
}
