import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { loginUser, registerUser } from '../api.js';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // Already logged in -> go to the right home page
  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value }); // controlled inputs

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await registerUser(form);
        setInfo('Registration successful. Please log in.');
        setMode('login');
      } else {
        const data = await loginUser(form.email, form.password);
        login(data.token, data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-layout">
      <section className="login-intro">
        <p className="login-eyebrow">Care, made simple</p>
        <h1>Book your clinic visit in seconds</h1>
        <ul className="login-features">
          <li><span className="feature-check" aria-hidden="true">✓</span>Find a doctor who fits your needs</li>
          <li><span className="feature-check" aria-hidden="true">✓</span>Choose a time that works for you</li>
          <li><span className="feature-check" aria-hidden="true">✓</span>Manage visits in one place</li>
        </ul>
      </section>
      <section className="login-card">
        <h2>{mode === 'login' ? 'Welcome back' : 'Create patient account'}</h2>
        <p className="login-description">{mode === 'login' ? 'Log in to book and manage your clinic visits.' : 'Create an account to get started with MediSlot.'}</p>
        <form onSubmit={handleSubmit} className="form">
          {mode === 'register' && (
            <>
              <label>Name<input name="name" value={form.name} onChange={onChange} required /></label>
              <label>Phone (10 digits)<input name="phone" value={form.phone} onChange={onChange} pattern="\d{10}" required /></label>
            </>
          )}
          <label>Email<input type="email" name="email" value={form.email} onChange={onChange} required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={onChange} minLength={6} required /></label>
          {error && <p className="msg error" role="alert">{error}</p>}
          {info && <p className="msg success" role="status">{info}</p>}
          <button className="btn" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}</button>
        </form>
        <p className="switch">
          {mode === 'login' ? 'New patient?' : 'Already registered?'}{' '}
          <button type="button" className="link-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account' : 'Login'}
          </button>
        </p>
      </section>
    </div>
  );
}
