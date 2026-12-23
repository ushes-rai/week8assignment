// Ushes Rai
const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// Protect every task route with JWT verification
router.use(protect);

const isValidDateInput = (value) => {
  if (value === null || value === '' || value === undefined) {
    return true;
  }
  return !Number.isNaN(Date.parse(value));
};

// CREATE a new task (POST /api/tasks)
router.post('/', async (req, res, next) => {
  try {
    const { title, description, isCompleted, dueDate } = req.body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ message: 'Task title is required' });
    }

    if (!isValidDateInput(dueDate)) {
      return res.status(400).json({ message: 'Please provide a valid due date' });
    }

    const newTask = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      isCompleted: Boolean(isCompleted),
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
});

// READ all tasks for logged-in user (GET /api/tasks?completed=true|false)
router.get('/', async (req, res, next) => {
  try {
    const filter = { user: req.user._id };

    if (req.query.completed === 'true') {
      filter.isCompleted = true;
    } else if (req.query.completed === 'false') {
      filter.isCompleted = false;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
});

// READ single task by ID (GET /api/tasks/:id)
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
});

// UPDATE task by ID (PUT /api/tasks/:id and PATCH /api/tasks/:id)
const updateTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const updates = {};

    if (req.body.title !== undefined) {
      if (typeof req.body.title !== 'string' || req.body.title.trim() === '') {
        return res.status(400).json({ message: 'Task title cannot be empty' });
      }
      updates.title = req.body.title.trim();
    }

    if (req.body.description !== undefined) {
      updates.description =
        typeof req.body.description === 'string'
          ? req.body.description.trim()
          : '';
    }

    if (req.body.isCompleted !== undefined) {
      if (typeof req.body.isCompleted !== 'boolean') {
        return res
          .status(400)
          .json({ message: 'isCompleted must be true or false' });
      }
      updates.isCompleted = req.body.isCompleted;
    }

    if (req.body.dueDate !== undefined) {
      if (!isValidDateInput(req.body.dueDate)) {
        return res
          .status(400)
          .json({ message: 'Please provide a valid due date' });
      }
      updates.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};

router.put('/:id', updateTask);
router.patch('/:id', updateTask);

// DELETE task by ID (DELETE /api/tasks/:id)
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const deletedTask = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deletedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({
      message: 'Task deleted successfully',
      deletedId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
