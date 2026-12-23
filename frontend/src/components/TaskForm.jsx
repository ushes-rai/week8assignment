// Ushes Rai
import React, { useState } from 'react';

function TaskForm({ onCreate, onNotify }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      onNotify('error', 'Please enter a task title before adding.');
      return;
    }

    setSubmitting(true);
    const created = await onCreate({
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null,
    });
    setSubmitting(false);

    if (created) {
      setTitle('');
      setDescription('');
      setDueDate('');
    }
  };

  return (
    <section className="panel" aria-labelledby="add-task-heading">
      <h2 id="add-task-heading" className="panel-title">
        Add a New Task
      </h2>
      <form className="task-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="task-title">Title *</label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Finish CSE 230 assignment"
            maxLength={100}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-due">Due Date</label>
          <input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <div className="form-group form-group-wide">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            rows="2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add extra details about this task..."
            maxLength={500}
          />
        </div>

        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Task'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default TaskForm;
