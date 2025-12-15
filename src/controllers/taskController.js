const { validateTask } = require('../utils/scheduleUtils');
const taskService = require('../services/taskService');

/**
 * GET /tasks - Get all tasks
 */
function getAllTasks(req, res) {
  try {
    const tasks = taskService.getAllTasks();
    return res.status(200).json({ tasks });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
}

/**
 * GET /tasks/:id - Get a task by ID
 */
function getTaskById(req, res) {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }
    
    const task = taskService.getTaskById(id);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    return res.status(200).json({ task });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
}

/**
 * POST /tasks - Create a new task
 */
function createTask(req, res) {
  try {
    const taskData = req.body;
    
    const validation = validateTask(taskData);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    
    const newTask = taskService.createTask(taskData);
    return res.status(201).json({ task: newTask });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
}

/**
 * PUT /tasks/:id - Update a task
 */
function updateTask(req, res) {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }
    
    const taskData = req.body;
    const validation = validateTask(taskData);
    
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    
    const updatedTask = taskService.updateTask(id, taskData);
    
    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    return res.status(200).json({ task: updatedTask });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
}

/**
 * DELETE /tasks/:id - Delete a task
 */
function deleteTask(req, res) {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }
    
    const deleted = taskService.deleteTask(id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    return res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
