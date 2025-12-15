import { Router, Request, Response } from 'express';
import db from '../db.js';
import { Task, CreateTaskRequest, Priority } from '../types.js';

const router = Router();

const VALID_PRIORITIES: Priority[] = ['low', 'medium', 'high'];

function validateCreateTaskRequest(body: any): { valid: boolean; error?: string; data?: CreateTaskRequest } {
  if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
    return { valid: false, error: 'Name is required and must be a non-empty string' };
  }

  if (body.duration_minutes === undefined || typeof body.duration_minutes !== 'number' || body.duration_minutes <= 0) {
    return { valid: false, error: 'Duration must be a positive number' };
  }

  if (!body.priority || !VALID_PRIORITIES.includes(body.priority)) {
    return { valid: false, error: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}` };
  }

  return {
    valid: true,
    data: {
      name: body.name.trim(),
      duration_minutes: body.duration_minutes,
      priority: body.priority,
    },
  };
}

// Get all tasks
router.get('/', (req: Request, res: Response): void => {
  try {
    const stmt = db.prepare('SELECT id, name, duration_minutes, priority, created_at FROM tasks ORDER BY id DESC');
    const tasks = stmt.all() as Task[];
    res.json({ data: tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Create a new task
router.post('/', (req: Request, res: Response): void => {
  try {
    const validation = validateCreateTaskRequest(req.body);

    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { name, duration_minutes, priority } = validation.data!;

    const stmt = db.prepare(
      'INSERT INTO tasks (name, duration_minutes, priority) VALUES (?, ?, ?)'
    );
    const result = stmt.run(name, duration_minutes, priority);

    const newTask = db
      .prepare('SELECT id, name, duration_minutes, priority, created_at FROM tasks WHERE id = ?')
      .get(result.lastInsertRowid) as Task;

    res.status(201).json({ data: newTask });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Delete a task by id
router.delete('/:id', (req: Request, res: Response): void => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid task ID' });
      return;
    }

    // Check if task exists
    const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id);

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    res.json({ data: { message: 'Task deleted successfully' } });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
