const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Task = require('./models/Task');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGO_URI;

if (!mongoUri || !mongoUri.startsWith('mongodb')) {
  console.error(
    'Missing or invalid MONGO_URI in .env. Add your MongoDB Atlas connection string, e.g. mongodb+srv://user:pass@cluster.mongodb.net/todo-list'
  );
} else {
  mongoose
    .connect(mongoUri)
    .then(() => console.log('Connected to MongoDB Atlas'))
    .catch((err) => console.error('MongoDB connection error:', err));
}

app.post('/add', async (req, res) => {
  try {
    const { text, description, priority, dueDate } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Task text is required' });
    }

    const task = new Task({
      text: text.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });
    
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add task' });
  }
});

app.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.put('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, description, completed, priority, dueDate } = req.body;

    const updatedTask = await Task.findByIdAndUpdate(
      id,
      {
        ...(text !== undefined && { text: text.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(completed !== undefined && { completed }),
        ...(priority !== undefined && { priority }),
        ...(dueDate !== undefined && { dueDate }),
      },
      { new: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

app.delete('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully', id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

app.delete('/clear-completed', async (req, res) => {
  try {
    const result = await Task.deleteMany({ completed: true });
    res.json({ message: 'Completed tasks cleared successfully', deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear completed tasks' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
