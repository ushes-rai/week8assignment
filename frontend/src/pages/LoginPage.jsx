// Ushes Rai
import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';

function LoginPage({ user, onAuthSuccess, onNotify }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorText('');

    if (!email.trim() || !password) {
      setErrorText('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authApi.login({
        email: email.trim(),
        password,
      });
      onAuthSuccess(data.token, data.user, 'Welcome back! Logged in safely.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setErrorText(error.message);
      onNotify('error', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-center">
      <div className="auth-card">
        <h1 className="auth-title">Todo App</h1>
        <p className="muted-text">Log in to manage your saved tasks.</p>

        {errorText && <p className="inline-error">{errorText}</p>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="auth-switch">
          Do not have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
