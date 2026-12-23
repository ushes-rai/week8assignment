// Ushes Rai
import React from 'react';

function TaskSkeleton({ count = 4 }) {
  const placeholders = Array.from({ length: count });

  return (
    <div className="task-grid" aria-busy="true" aria-label="Loading tasks">
      {placeholders.map((_, index) => (
        <div className="task-card skeleton-card" key={index}>
          <div className="skeleton-row">
            <div className="skeleton-line skeleton-badge"></div>
            <div className="skeleton-line skeleton-date"></div>
          </div>
          <div className="skeleton-line skeleton-title"></div>
          <div className="skeleton-line"></div>
          <div className="skeleton-line short"></div>
          <div className="skeleton-actions">
            <div className="skeleton-line skeleton-btn"></div>
            <div className="skeleton-line skeleton-btn"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default TaskSkeleton;
