// Ushes Rai
import React, { useCallback, useEffect, useState } from 'react';
import { taskApi } from '../services/api';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import TaskSkeleton from '../components/TaskSkeleton';

function DashboardPage({ user, onLogout, onUnauthorized, onNotify }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const handleApiError = useCallback(
    (error) => {
      if (error.status === 401) {
        onUnauthorized(error.message || 'Session expired. Please log in again.');
        return;
      }
      onNotify('error', error.message || 'Something went wrong.');
    },
    [onNotify, onUnauthorized]
  );

  const fetchTasks = useCallback(
    async (activeFilter) => {
      setLoading(true);
      try {
        const data = await taskApi.getAll(activeFilter);
        setTasks(Array.isArray(data) ? data : []);
      } catch (error) {
        handleApiError(error);
      } finally {
        setLoading(false);
      }
    },
    [handleApiError]
  );

  useEffect(() => {
    fetchTasks(filter);
  }, [filter, fetchTasks]);

  const handleCreateTask = async (payload) => {
    try {
      const created = await taskApi.create(payload);
      if (filter !== 'completed') {
        setTasks((prev) => [created, ...prev]);
      }
      onNotify('success', 'Task added and saved to database.');
      return true;
    } catch (error) {
      handleApiError(error);
      return false;
    }
  };

  const handleUpdateTask = async (id, payload) => {
    try {
      const updated = await taskApi.update(id, payload);
      setTasks((prev) =>
        prev.map((item) => ((item._id || item.id) === id ? updated : item))
      );
      onNotify('success', 'Task updated successfully.');
      return true;
    } catch (error) {
      handleApiError(error);
      return false;
    }
  };

  const handleToggleComplete = async (id, nextValue) => {
    try {
      const updated = await taskApi.toggleComplete(id, nextValue);
      setTasks((prev) => {
        const replaced = prev.map((item) =>
          (item._id || item.id) === id ? updated : item
        );
        if (filter === 'completed') {
          return replaced.filter((item) => item.isCompleted);
        }
        if (filter === 'pending') {
          return replaced.filter((item) => !item.isCompleted);
        }
        return replaced;
      });
      onNotify(
        'success',
        nextValue ? 'Task marked as completed.' : 'Task moved back to pending.'
      );
    } catch (error) {
      handleApiError(error);
    }
  };

  // Remove item from local UI state ONLY after server returns 200 OK
  const handleDeleteTask = async (id) => {
    try {
      await taskApi.remove(id);
      setTasks((prev) => prev.filter((item) => (item._id || item.id) !== id));
      onNotify('success', 'Task deleted from database.');
      return true;
    } catch (error) {
      handleApiError(error);
      return false;
    }
  };

  const completedCount = tasks.filter((item) => item.isCompleted).length;
  const pendingCount = tasks.length - completedCount;

  return (
    <div className="dashboard-shell">
      <header className="top-bar">
        <div>
          <h1 className="brand-title">Todo App</h1>
          <p className="brand-subtitle">Signed in as {user.name} ({user.email})</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onLogout}>
          Log Out
        </button>
      </header>

      <main className="dashboard-main">
        <TaskForm onCreate={handleCreateTask} onNotify={onNotify} />

        <section className="panel">
          <div className="list-header">
            <div>
              <h2 className="panel-title">Your Tasks</h2>
              <p className="muted-text">
                Showing {tasks.length} task{tasks.length === 1 ? '' : 's'} ({pendingCount} pending, {completedCount} completed)
              </p>
            </div>

            <div className="filter-group" role="group" aria-label="Filter tasks">
              {['all', 'pending', 'completed'].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`filter-btn ${filter === value ? 'active' : ''}`}
                  onClick={() => setFilter(value)}
                >
                  {value.charAt(0).toUpperCase() + value.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <TaskSkeleton count={4} />
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks found for this view. Add a new task above to get started.</p>
            </div>
          ) : (
            <div className="task-grid">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id || task.id}
                  task={task}
                  onUpdate={handleUpdateTask}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                  onNotify={onNotify}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;
