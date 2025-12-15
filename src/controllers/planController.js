const { buildSchedule, isValidTimeFormat } = require('../utils/scheduleUtils');
const taskService = require('../services/taskService');

/**
 * POST /plan - Generate a sequential schedule based on all tasks
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
function createPlan(req, res) {
  try {
    const { start_time } = req.body;
    const startTime = start_time || '09:00';

    if (!isValidTimeFormat(startTime)) {
      return res.status(400).json({
        error: 'Invalid start_time format. Expected HH:MM (e.g., "09:00")'
      });
    }

    const tasks = taskService.getAllTasks();

    if (tasks.length === 0) {
      return res.status(200).json({
        schedule: [],
        message: 'No tasks available to schedule'
      });
    }

    const schedule = buildSchedule(tasks, startTime);

    return res.status(200).json({
      schedule,
      start_time: startTime,
      task_count: tasks.length,
      scheduled_count: schedule.length
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error while creating plan',
      details: error.message
    });
  }
}

module.exports = {
  createPlan
};
