import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import './AuthPage.css';

/**
 * HOW BACKEND IS CONNECTED HERE:
 *
 * handleSubmit() calls useAuth().login(email, password)
 *   → AuthContext.login()
 *   → authService.login()
 *   → POST /api/auth/login { email, password }
 *   → auth.controller.login()
 *     - Finds user by email in MongoDB (User.findOne + .select('+password'))
 *     - Compares password with bcryptjs
 *     - Signs JWT (7 day expiry, signed with JWT_SECRET from .env)
 *   → Returns { token, user: { id, name, email, plan, usage } }
 *   → Token stored in localStorage as 'repurify_token'
 *   → All future apiClient requests auto-attach it as 'Authorization: Bearer <token>'
 *   → Navigate to /dashboard
 *
 * On any future page load:
 *   AuthContext checks localStorage for token → calls GET /api/auth/me to verify
 *   If valid: restores user session silently
 *   If expired/invalid: clears token, shows login page
 */

export default function LoginPage() {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const [form, setForm]         = useState({ email: '', password: '' });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [serverErr, setServerErr] = useState('');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.email)                             e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email))  e.email    = 'Enter a valid email';
    if (!form.password)                          e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setServerErr('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setServerErr(err?.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__left">
        <div className="auth-page__left-inner">
          <Link to="/" className="auth-page__logo-mark">R</Link>
          <h1 className="auth-page__headline">Welcome<br />back.</h1>
          <p className="auth-page__sub">
            Your content engine is waiting. Sign in and keep publishing.
          </p>
          <div className="auth-page__platforms stagger">
            {['LinkedIn Post','Twitter Thread','Newsletter','Blog Summary','Hook'].map(p => (
              <span key={p} className="auth-page__platform-chip anim-fadeUp">{p}</span>
            ))}
          </div>
          <div className="auth-page__glow" />
        </div>
      </div>

      <div className="auth-page__right">
        <div className="auth-page__form-wrap anim-fadeUp">
          <Link to="/" className="auth-page__back">← Back to Repurify</Link>

          <div className="auth-page__form-header">
            <h2 className="auth-page__form-title">Sign in</h2>
            <p className="auth-page__form-sub">Access your workspace</p>
          </div>

          {serverErr && (
            <div className="auth-page__error-banner anim-scaleIn">
              <span>⚠</span> {serverErr}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-page__form" noValidate>
            <Input label="Email" type="email" placeholder="you@company.com"
              value={form.email} onChange={set('email')} error={errors.email}
              autoComplete="email" required />
            <Input label="Password" type="password" placeholder="••••••••"
              value={form.password} onChange={set('password')} error={errors.password}
              autoComplete="current-password" required />
            <Button type="submit" fullWidth loading={loading} size="lg">Sign in</Button>
          </form>

          <div className="auth-page__divider"><span>or</span></div>

          <p className="auth-page__switch">
            Don't have an account?{' '}
            <Link to="/register" className="auth-page__switch-link">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
