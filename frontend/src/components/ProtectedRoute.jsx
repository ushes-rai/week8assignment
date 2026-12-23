// Ushes Rai
import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ user, loading, children }) {
  if (loading) {
    return (
      <div className="page-center">
        <div className="auth-card">
          <div className="skeleton-line skeleton-title"></div>
          <div className="skeleton-line"></div>
          <div className="skeleton-line short"></div>
          <p className="muted-text">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
