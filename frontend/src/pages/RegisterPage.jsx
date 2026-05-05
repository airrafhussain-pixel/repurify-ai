import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import './AuthPage.css';

/**
 * HOW BACKEND IS CONNECTED HERE:
 *
 * handleSubmit() calls useAuth().register(name, email, password)
 *   → AuthContext.register()
 *   → authService.register()
 *   → POST /api/auth/register { name, email, password }
 *   → auth.controller.register()
 *     - Checks for duplicate email: User.findOne({ email })
 *     - Creates new User document in MongoDB
 *     - Password is hashed by bcryptjs pre-save hook (12 salt rounds)
 *     - Signs JWT and returns it with sanitized user object
 *   → Token stored in localStorage as 'repurify_token'
 *   → Navigate to /dashboard — user is immediately signed in
 *
 * New user starts on 'free' plan with usage.repurposesThisMonth = 0
 * The plan and usage are stored on the User MongoDB document and
 * checked by the repurpose controller on every generation request.
 */

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [form, setForm]           = useState({ name:'', email:'', password:'', confirm:'' });
  const [errors, setErrors]       = useState({});
  const [loading, setLoading]     = useState(false);
  const [serverErr, setServerErr] = useState('');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim())                       e.name     = 'Name is required';
    if (!form.email)                             e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email))  e.email    = 'Enter a valid email';
    if (!form.password)                          e.password = 'Password is required';
    else if (form.password.length < 8)           e.password = 'Must be at least 8 characters';
    if (form.password !== form.confirm)          e.confirm  = 'Passwords do not match';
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
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setServerErr(err?.response?.data?.message || 'Could not create account. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__left">
        <div className="auth-page__left-inner">
          <Link to="/" className="auth-page__logo-mark">R</Link>
          <h1 className="auth-page__headline">Start for<br />free today.</h1>
          <p className="auth-page__sub">
            Join thousands of creators and marketers who repurpose their content 10x faster.
          </p>
          <div className="auth-page__stats stagger">
            {[['10x','Faster content'],['5+','Output formats'],['100%','Brand-safe']].map(([n,l]) => (
              <div key={n} className="auth-page__stat anim-fadeUp">
                <span className="auth-page__stat-num">{n}</span>
                <span className="auth-page__stat-label">{l}</span>
              </div>
            ))}
          </div>
          <div className="auth-page__glow" />
        </div>
      </div>

      <div className="auth-page__right">
        <div className="auth-page__form-wrap anim-fadeUp">
          <Link to="/" className="auth-page__back">← Back to Repurify</Link>

          <div className="auth-page__form-header">
            <h2 className="auth-page__form-title">Create account</h2>
            <p className="auth-page__form-sub">Free forever · No credit card needed</p>
          </div>

          {serverErr && (
            <div className="auth-page__error-banner anim-scaleIn">
              <span>⚠</span> {serverErr}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-page__form" noValidate>
            <Input label="Full name" type="text" placeholder="Alex Johnson"
              value={form.name} onChange={set('name')} error={errors.name} required />
            <Input label="Email" type="email" placeholder="you@company.com"
              value={form.email} onChange={set('email')} error={errors.email} required />
            <Input label="Password" type="password" placeholder="Min. 8 characters"
              value={form.password} onChange={set('password')} error={errors.password}
              helper="At least 8 characters" required />
            <Input label="Confirm password" type="password" placeholder="••••••••"
              value={form.confirm} onChange={set('confirm')} error={errors.confirm} required />
            <Button type="submit" fullWidth loading={loading} size="lg">Create account</Button>
          </form>

          <p className="auth-page__terms">
            By signing up you agree to our{' '}
            <a href="/terms" className="auth-page__switch-link">Terms</a> and{' '}
            <a href="/privacy" className="auth-page__switch-link">Privacy Policy</a>.
          </p>

          <div className="auth-page__divider"><span>or</span></div>

          <p className="auth-page__switch">
            Already have an account?{' '}
            <Link to="/login" className="auth-page__switch-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
