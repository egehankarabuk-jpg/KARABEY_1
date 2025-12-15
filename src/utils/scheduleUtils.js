/**
 * Utility functions for time arithmetic and scheduling logic
 */

/**
 * Converts minutes to HH:MM format
 * @param {number} minutes - Total minutes (e.g., 545 for 09:05)
 * @returns {string} Time in HH:MM format (e.g., "09:05")
 */
function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Converts HH:MM format to total minutes
 * @param {string} timeStr - Time in HH:MM format (e.g., "09:05")
 * @returns {number} Total minutes (e.g., 545)
 */
function timeToMinutes(timeStr) {
  const [hours, mins] = timeStr.split(':').map(Number);
  return hours * 60 + mins;
}

/**
 * Adds duration in minutes to a time string
 * @param {string} timeStr - Start time in HH:MM format
 * @param {number} durationMinutes - Duration to add in minutes
 * @returns {string} End time in HH:MM format
 */
function addMinutesToTime(timeStr, durationMinutes) {
  const startMinutes = timeToMinutes(timeStr);
  const endMinutes = startMinutes + durationMinutes;
  return minutesToTime(endMinutes);
}

/**
 * Priority order mapping for sorting
 */
const PRIORITY_ORDER = {
  high: 1,
  medium: 2,
  low: 3
};

/**
 * Sorts tasks by priority (high → medium → low)
 * @param {Array} tasks - Array of task objects with priority field
 * @returns {Array} Sorted tasks array
 */
function sortTasksByPriority(tasks) {
  return [...tasks].sort((a, b) => {
    const priorityA = PRIORITY_ORDER[a.priority?.toLowerCase()] || 999;
    const priorityB = PRIORITY_ORDER[b.priority?.toLowerCase()] || 999;
    return priorityA - priorityB;
  });
}

/**
 * Builds a sequential schedule starting from a given start time
 * @param {Array} tasks - Array of task objects with {name, duration_minutes, priority}
 * @param {string} startTime - Start time in HH:MM format (default: "09:00")
 * @returns {Array} Array of schedule strings in format "HH:MM–HH:MM Task Name"
 */
function buildSchedule(tasks, startTime = '09:00') {
  if (!tasks || tasks.length === 0) {
    return [];
  }

  const sortedTasks = sortTasksByPriority(tasks);
  const schedule = [];
  let currentTime = startTime;

  for (const task of sortedTasks) {
    const duration = task.duration_minutes || 0;
    
    if (duration <= 0) {
      continue;
    }

    const endTime = addMinutesToTime(currentTime, duration);
    const scheduleEntry = `${currentTime}–${endTime} ${task.name}`;
    schedule.push(scheduleEntry);
    
    currentTime = endTime;
  }

  return schedule;
}

/**
 * Validates a time string in HH:MM format
 * @param {string} timeStr - Time string to validate
 * @returns {boolean} True if valid, false otherwise
 */
function isValidTimeFormat(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') {
    return false;
  }
  
  const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(timeStr);
}

/**
 * Validates a task object
 * @param {Object} task - Task object to validate
 * @returns {Object} Validation result with {valid: boolean, error: string}
 */
function validateTask(task) {
  if (!task || typeof task !== 'object') {
    return { valid: false, error: 'Task must be an object' };
  }

  if (!task.name || typeof task.name !== 'string') {
    return { valid: false, error: 'Task must have a name (string)' };
  }

  if (typeof task.duration_minutes !== 'number' || task.duration_minutes < 0) {
    return { valid: false, error: 'Task must have a valid duration_minutes (non-negative number)' };
  }

  const validPriorities = ['high', 'medium', 'low'];
  if (!task.priority || !validPriorities.includes(task.priority.toLowerCase())) {
    return { valid: false, error: 'Task must have a valid priority (high, medium, or low)' };
  }

  return { valid: true };
}

module.exports = {
  minutesToTime,
  timeToMinutes,
  addMinutesToTime,
  sortTasksByPriority,
  buildSchedule,
  isValidTimeFormat,
  validateTask,
  PRIORITY_ORDER
};
