// Ushes Rai
import React, { useEffect } from 'react';

function NotificationBar({ notification, onClose }) {
  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification, onClose]);

  if (!notification) return null;

  const className = `notification-bar ${
    notification.type === 'error'
      ? 'notification-error'
      : 'notification-success'
  }`;

  return (
    <div className={className} role="alert" aria-live="polite">
      <span>{notification.message}</span>
      <button
        type="button"
        className="notification-close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        x
      </button>
    </div>
  );
}

export default NotificationBar;
