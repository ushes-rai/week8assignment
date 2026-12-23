// Ushes Rai
import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import {
  authApi,
  clearAccessToken,
  setAccessToken,
} from './services/api';
import ProtectedRoute from './components/ProtectedRoute';
import NotificationBar from './components/NotificationBar';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  // Restore session from HttpOnly cookie on initial load / page refresh
  useEffect(() => {
    const checkSession = async () => {
      try {
        const data = await authApi.me();
        setAccessToken(data.token);
        setUser(data.user);
      } catch {
        clearAccessToken();
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    checkSession();
  }, []);

  const handleAuthSuccess = useCallback(
    (token, loggedInUser, message) => {
      setAccessToken(token);
      setUser(loggedInUser);
      showNotification('success', message);
    },
    [showNotification]
  );

  const handleLogout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if network fails, clear client memory state safely
    } finally {
      clearAccessToken();
      setUser(null);
      showNotification('success', 'You have been logged out.');
    }
  }, [showNotification]);

  const handleUnauthorized = useCallback(
    (message) => {
      clearAccessToken();
      setUser(null);
      showNotification('error', message);
    },
    [showNotification]
  );

  return (
    <div className="app-container">
      <NotificationBar notification={notification} onClose={clearNotification} />

      <Routes>
        <Route
          path="/login"
          element={
            <LoginPage
              user={user}
              onAuthSuccess={handleAuthSuccess}
              onNotify={showNotification}
            />
          }
        />
        <Route
          path="/signup"
          element={
            <SignupPage
              user={user}
              onAuthSuccess={handleAuthSuccess}
              onNotify={showNotification}
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user} loading={authLoading}>
              <DashboardPage
                user={user}
                onLogout={handleLogout}
                onUnauthorized={handleUnauthorized}
                onNotify={showNotification}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </div>
  );
}

export default App;
