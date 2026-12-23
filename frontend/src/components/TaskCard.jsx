// Ushes Rai
import React, { useState } from 'react';

const formatDisplayDate = (dateValue) => {
  if (!dateValue) return 'No due date';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return 'No due date';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  return String(dateValue).slice(0, 10);
};

function TaskCard({ task, onUpdate, onToggleComplete, onDelete, onNotify }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [editDueDate, setEditDueDate] = useState(toDateInputValue(task.dueDate));
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const taskId = task._id || task.id;

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      onNotify('error', 'Task title cannot be empty.');
      return;
    }

    setSaving(true);
    const updated = await onUpdate(taskId, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      dueDate: editDueDate || null,
    });
    setSaving(false);

    if (updated) {
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditDueDate(toDateInputValue(task.dueDate));
    setIsEditing(false);
  };

  const handleToggle = async () => {
    setToggling(true);
    await onToggleComplete(taskId, !task.isCompleted);
    setToggling(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const ok = await onDelete(taskId);
    if (!ok) {
      setDeleting(false);
    }
  };

  if (isEditing) {
    return (
      <article className="task-card task-card-editing">
        <form onSubmit={handleSaveEdit} className="edit-form">
          <div className="form-group">
            <label htmlFor={`edit-title-${taskId}`}>Title</label>
            <input
              id={`edit-title-${taskId}`}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor={`edit-desc-${taskId}`}>Description</label>
            <textarea
              id={`edit-desc-${taskId}`}
              rows="2"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              maxLength={500}
            />
          </div>

          <div className="form-group">
            <label htmlFor={`edit-date-${taskId}`}>Due Date</label>
            <input
              id={`edit-date-${taskId}`}
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
            />
          </div>

          <div className="task-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCancelEdit}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`task-card ${task.isCompleted ? 'task-completed' : ''}`}>
      <div className="task-card-top">
        <span
          className={`status-badge ${
            task.isCompleted ? 'badge-done' : 'badge-pending'
          }`}
        >
          {task.isCompleted ? 'Completed' : 'Pending'}
        </span>
        <span className="task-date">{formatDisplayDate(task.dueDate)}</span>
      </div>

      <h3 className="task-title">{task.title}</h3>
      <p className="task-desc">
        {task.description ? task.description : 'No description provided.'}
      </p>

      <div className="task-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleToggle}
          disabled={toggling || deleting}
        >
          {toggling
            ? 'Updating...'
            : task.isCompleted
            ? 'Mark Pending'
            : 'Complete'}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setIsEditing(true)}
          disabled={toggling || deleting}
        >
          Edit
        </button>

        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={handleDelete}
          disabled={deleting || toggling}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  );
}

export default TaskCard;
