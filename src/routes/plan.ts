import { Router, Request, Response } from 'express';
import db from '../db.js';
import { Task } from '../types.js';

const router = Router();

interface ScheduleItem extends Task {
  start_time: string;
  end_time: string;
}

router.post('/', (req: Request, res: Response): void => {
  try {
    // Fetch all tasks
    const stmt = db.prepare('SELECT id, name, duration_minutes, priority, created_at FROM tasks');
    const tasks = stmt.all() as Task[];

    // Simple scheduling algorithm:
    // Sort by priority (high > medium > low)
    // Then schedule sequentially starting from 9:00 AM today
    
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    
    tasks.sort((a, b) => {
      const pA = priorityOrder[a.priority] || 99;
      const pB = priorityOrder[b.priority] || 99;
      return pA - pB;
    });

    const schedule: ScheduleItem[] = [];
    let currentTime = new Date();
    currentTime.setHours(9, 0, 0, 0); // Start at 9:00 AM

    // If it's already past 9 AM, maybe start tomorrow? 
    // For simplicity, let's just use "today 9am" as a base, 
    // or if we want to be realistic, "now" if it's working hours.
    // Let's stick to a fixed start time for deterministic output for now, or just relative times.
    
    for (const task of tasks) {
      const startTime = new Date(currentTime);
      const endTime = new Date(currentTime.getTime() + task.duration_minutes * 60000);
      
      schedule.push({
        ...task,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString()
      });
      
      currentTime = endTime;
    }

    res.json({ data: schedule });
  } catch (error) {
    console.error('Error generating plan:', error);
    res.status(500).json({ error: 'Failed to generate plan' });
  }
});

export default router;
