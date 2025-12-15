/**
 * Task service for managing tasks in memory
 * In a real application, this would interact with a database
 */

let tasks = [];
let nextId = 1;

/**
 * Get all tasks
 * @returns {Array} All tasks
 */
function getAllTasks() {
  return [...tasks];
}

/**
 * Get a task by ID
 * @param {number} id - Task ID
 * @returns {Object|null} Task object or null if not found
 */
function getTaskById(id) {
  return tasks.find(task => task.id === id) || null;
}

/**
 * Create a new task
 * @param {Object} taskData - Task data {name, duration_minutes, priority}
 * @returns {Object} Created task with ID
 */
function createTask(taskData) {
  const newTask = {
    id: nextId++,
    name: taskData.name,
    duration_minutes: taskData.duration_minutes,
    priority: taskData.priority.toLowerCase()
  };
  
  tasks.push(newTask);
  return newTask;
}

/**
 * Update a task
 * @param {number} id - Task ID
 * @param {Object} taskData - Updated task data
 * @returns {Object|null} Updated task or null if not found
 */
function updateTask(id, taskData) {
  const index = tasks.findIndex(task => task.id === id);
  
  if (index === -1) {
    return null;
  }
  
  tasks[index] = {
    ...tasks[index],
    ...taskData,
    id: tasks[index].id,
    priority: taskData.priority ? taskData.priority.toLowerCase() : tasks[index].priority
  };
  
  return tasks[index];
}

/**
 * Delete a task
 * @param {number} id - Task ID
 * @returns {boolean} True if deleted, false if not found
 */
function deleteTask(id) {
  const index = tasks.findIndex(task => task.id === id);
  
  if (index === -1) {
    return false;
  }
  
  tasks.splice(index, 1);
  return true;
}

/**
 * Clear all tasks (useful for testing)
 */
function clearTasks() {
  tasks = [];
  nextId = 1;
}

/**
 * Seed tasks with sample data (for demo purposes)
 */
function seedTasks() {
  clearTasks();
  
  const sampleTasks = [
    { name: 'Rapor Hazırla', duration_minutes: 45, priority: 'high' },
    { name: 'E-posta Cevapla', duration_minutes: 30, priority: 'medium' },
    { name: 'Toplantı Yap', duration_minutes: 60, priority: 'high' },
    { name: 'Kod İncele', duration_minutes: 90, priority: 'medium' },
    { name: 'Kahve Molası', duration_minutes: 15, priority: 'low' }
  ];
  
  sampleTasks.forEach(taskData => createTask(taskData));
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  clearTasks,
  seedTasks
};
