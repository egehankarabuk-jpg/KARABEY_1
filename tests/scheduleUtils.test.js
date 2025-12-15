const {
  minutesToTime,
  timeToMinutes,
  addMinutesToTime,
  sortTasksByPriority,
  buildSchedule,
  isValidTimeFormat,
  validateTask,
  PRIORITY_ORDER
} = require('../src/utils/scheduleUtils');

describe('scheduleUtils', () => {
  describe('minutesToTime', () => {
    test('converts minutes to HH:MM format', () => {
      expect(minutesToTime(0)).toBe('00:00');
      expect(minutesToTime(60)).toBe('01:00');
      expect(minutesToTime(540)).toBe('09:00');
      expect(minutesToTime(545)).toBe('09:05');
      expect(minutesToTime(1439)).toBe('23:59');
    });

    test('handles single digit hours and minutes with leading zeros', () => {
      expect(minutesToTime(65)).toBe('01:05');
      expect(minutesToTime(125)).toBe('02:05');
    });
  });

  describe('timeToMinutes', () => {
    test('converts HH:MM to minutes', () => {
      expect(timeToMinutes('00:00')).toBe(0);
      expect(timeToMinutes('01:00')).toBe(60);
      expect(timeToMinutes('09:00')).toBe(540);
      expect(timeToMinutes('09:05')).toBe(545);
      expect(timeToMinutes('23:59')).toBe(1439);
    });
  });

  describe('addMinutesToTime', () => {
    test('adds minutes to time correctly', () => {
      expect(addMinutesToTime('09:00', 45)).toBe('09:45');
      expect(addMinutesToTime('09:45', 30)).toBe('10:15');
      expect(addMinutesToTime('10:15', 60)).toBe('11:15');
    });

    test('handles time crossing hour boundaries', () => {
      expect(addMinutesToTime('09:30', 45)).toBe('10:15');
      expect(addMinutesToTime('11:45', 30)).toBe('12:15');
    });

    test('handles multi-hour durations', () => {
      expect(addMinutesToTime('09:00', 120)).toBe('11:00');
      expect(addMinutesToTime('08:30', 150)).toBe('11:00');
    });
  });

  describe('sortTasksByPriority', () => {
    test('sorts tasks by priority: high, medium, low', () => {
      const tasks = [
        { name: 'Task 1', priority: 'low' },
        { name: 'Task 2', priority: 'high' },
        { name: 'Task 3', priority: 'medium' },
        { name: 'Task 4', priority: 'high' },
        { name: 'Task 5', priority: 'low' }
      ];

      const sorted = sortTasksByPriority(tasks);

      expect(sorted[0].priority).toBe('high');
      expect(sorted[1].priority).toBe('high');
      expect(sorted[2].priority).toBe('medium');
      expect(sorted[3].priority).toBe('low');
      expect(sorted[4].priority).toBe('low');
    });

    test('handles mixed case priorities', () => {
      const tasks = [
        { name: 'Task 1', priority: 'LOW' },
        { name: 'Task 2', priority: 'High' },
        { name: 'Task 3', priority: 'MEDIUM' }
      ];

      const sorted = sortTasksByPriority(tasks);

      expect(sorted[0].priority.toLowerCase()).toBe('high');
      expect(sorted[1].priority.toLowerCase()).toBe('medium');
      expect(sorted[2].priority.toLowerCase()).toBe('low');
    });

    test('does not mutate original array', () => {
      const tasks = [
        { name: 'Task 1', priority: 'low' },
        { name: 'Task 2', priority: 'high' }
      ];

      const sorted = sortTasksByPriority(tasks);

      expect(tasks[0].priority).toBe('low');
      expect(sorted[0].priority).toBe('high');
    });
  });

  describe('buildSchedule', () => {
    test('builds sequential schedule with no gaps', () => {
      const tasks = [
        { name: 'Task A', duration_minutes: 45, priority: 'high' },
        { name: 'Task B', duration_minutes: 30, priority: 'medium' },
        { name: 'Task C', duration_minutes: 60, priority: 'low' }
      ];

      const schedule = buildSchedule(tasks, '09:00');

      expect(schedule).toEqual([
        '09:00–09:45 Task A',
        '09:45–10:15 Task B',
        '10:15–11:15 Task C'
      ]);
    });

    test('uses default start time of 09:00', () => {
      const tasks = [
        { name: 'Task A', duration_minutes: 30, priority: 'high' }
      ];

      const schedule = buildSchedule(tasks);

      expect(schedule[0]).toBe('09:00–09:30 Task A');
    });

    test('respects priority order in schedule', () => {
      const tasks = [
        { name: 'Low Priority', duration_minutes: 30, priority: 'low' },
        { name: 'High Priority', duration_minutes: 30, priority: 'high' },
        { name: 'Medium Priority', duration_minutes: 30, priority: 'medium' }
      ];

      const schedule = buildSchedule(tasks, '09:00');

      expect(schedule[0]).toBe('09:00–09:30 High Priority');
      expect(schedule[1]).toBe('09:30–10:00 Medium Priority');
      expect(schedule[2]).toBe('10:00–10:30 Low Priority');
    });

    test('handles empty task array', () => {
      const schedule = buildSchedule([], '09:00');
      expect(schedule).toEqual([]);
    });

    test('handles null or undefined tasks', () => {
      expect(buildSchedule(null, '09:00')).toEqual([]);
      expect(buildSchedule(undefined, '09:00')).toEqual([]);
    });

    test('skips tasks with zero or negative duration', () => {
      const tasks = [
        { name: 'Task A', duration_minutes: 30, priority: 'high' },
        { name: 'Task B', duration_minutes: 0, priority: 'medium' },
        { name: 'Task C', duration_minutes: -10, priority: 'low' },
        { name: 'Task D', duration_minutes: 15, priority: 'low' }
      ];

      const schedule = buildSchedule(tasks, '09:00');

      expect(schedule.length).toBe(2);
      expect(schedule[0]).toBe('09:00–09:30 Task A');
      expect(schedule[1]).toBe('09:30–09:45 Task D');
    });

    test('ensures no overlaps in schedule', () => {
      const tasks = [
        { name: 'Task 1', duration_minutes: 45, priority: 'high' },
        { name: 'Task 2', duration_minutes: 30, priority: 'high' },
        { name: 'Task 3', duration_minutes: 90, priority: 'medium' }
      ];

      const schedule = buildSchedule(tasks, '09:00');

      expect(schedule[0]).toBe('09:00–09:45 Task 1');
      expect(schedule[1]).toBe('09:45–10:15 Task 2');
      expect(schedule[2]).toBe('10:15–11:45 Task 3');
    });
  });

  describe('isValidTimeFormat', () => {
    test('validates correct time formats', () => {
      expect(isValidTimeFormat('09:00')).toBe(true);
      expect(isValidTimeFormat('00:00')).toBe(true);
      expect(isValidTimeFormat('23:59')).toBe(true);
      expect(isValidTimeFormat('12:30')).toBe(true);
    });

    test('rejects invalid time formats', () => {
      expect(isValidTimeFormat('25:00')).toBe(false);
      expect(isValidTimeFormat('12:60')).toBe(false);
      expect(isValidTimeFormat('9:00')).toBe(false);
      expect(isValidTimeFormat('09:5')).toBe(false);
      expect(isValidTimeFormat('not a time')).toBe(false);
      expect(isValidTimeFormat('')).toBe(false);
      expect(isValidTimeFormat(null)).toBe(false);
      expect(isValidTimeFormat(undefined)).toBe(false);
    });
  });

  describe('validateTask', () => {
    test('validates correct task object', () => {
      const task = {
        name: 'Test Task',
        duration_minutes: 30,
        priority: 'high'
      };

      const result = validateTask(task);
      expect(result.valid).toBe(true);
    });

    test('accepts all valid priorities', () => {
      const priorities = ['high', 'medium', 'low', 'HIGH', 'Medium', 'LOW'];

      priorities.forEach(priority => {
        const task = {
          name: 'Test Task',
          duration_minutes: 30,
          priority
        };

        const result = validateTask(task);
        expect(result.valid).toBe(true);
      });
    });

    test('rejects task without name', () => {
      const task = {
        duration_minutes: 30,
        priority: 'high'
      };

      const result = validateTask(task);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('name');
    });

    test('rejects task with non-string name', () => {
      const task = {
        name: 123,
        duration_minutes: 30,
        priority: 'high'
      };

      const result = validateTask(task);
      expect(result.valid).toBe(false);
    });

    test('rejects task without duration_minutes', () => {
      const task = {
        name: 'Test Task',
        priority: 'high'
      };

      const result = validateTask(task);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('duration');
    });

    test('rejects task with negative duration', () => {
      const task = {
        name: 'Test Task',
        duration_minutes: -10,
        priority: 'high'
      };

      const result = validateTask(task);
      expect(result.valid).toBe(false);
    });

    test('rejects task with invalid priority', () => {
      const task = {
        name: 'Test Task',
        duration_minutes: 30,
        priority: 'urgent'
      };

      const result = validateTask(task);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('priority');
    });

    test('rejects null or undefined task', () => {
      expect(validateTask(null).valid).toBe(false);
      expect(validateTask(undefined).valid).toBe(false);
    });
  });

  describe('PRIORITY_ORDER', () => {
    test('defines correct priority order', () => {
      expect(PRIORITY_ORDER.high).toBeLessThan(PRIORITY_ORDER.medium);
      expect(PRIORITY_ORDER.medium).toBeLessThan(PRIORITY_ORDER.low);
    });
  });
});
