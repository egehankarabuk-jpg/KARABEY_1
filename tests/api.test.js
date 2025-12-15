const request = require('supertest');
const app = require('../src/server');
const taskService = require('../src/services/taskService');

describe('API Integration Tests', () => {
  beforeEach(() => {
    taskService.clearTasks();
  });

  describe('GET /', () => {
    test('returns API information', async () => {
      const response = await request(app).get('/');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('endpoints');
    });
  });

  describe('POST /tasks', () => {
    test('creates a new task', async () => {
      const taskData = {
        name: 'Test Task',
        duration_minutes: 30,
        priority: 'high'
      };

      const response = await request(app)
        .post('/tasks')
        .send(taskData);

      expect(response.status).toBe(201);
      expect(response.body.task).toHaveProperty('id');
      expect(response.body.task.name).toBe('Test Task');
      expect(response.body.task.duration_minutes).toBe(30);
      expect(response.body.task.priority).toBe('high');
    });

    test('rejects invalid task data', async () => {
      const invalidTask = {
        name: 'Test Task',
        duration_minutes: -10,
        priority: 'high'
      };

      const response = await request(app)
        .post('/tasks')
        .send(invalidTask);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /tasks', () => {
    test('returns all tasks', async () => {
      taskService.createTask({ name: 'Task 1', duration_minutes: 30, priority: 'high' });
      taskService.createTask({ name: 'Task 2', duration_minutes: 45, priority: 'medium' });

      const response = await request(app).get('/tasks');

      expect(response.status).toBe(200);
      expect(response.body.tasks).toHaveLength(2);
    });

    test('returns empty array when no tasks exist', async () => {
      const response = await request(app).get('/tasks');

      expect(response.status).toBe(200);
      expect(response.body.tasks).toEqual([]);
    });
  });

  describe('GET /tasks/:id', () => {
    test('returns a task by ID', async () => {
      const task = taskService.createTask({ name: 'Task 1', duration_minutes: 30, priority: 'high' });

      const response = await request(app).get(`/tasks/${task.id}`);

      expect(response.status).toBe(200);
      expect(response.body.task.id).toBe(task.id);
      expect(response.body.task.name).toBe('Task 1');
    });

    test('returns 404 for non-existent task', async () => {
      const response = await request(app).get('/tasks/999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /tasks/:id', () => {
    test('updates a task', async () => {
      const task = taskService.createTask({ name: 'Task 1', duration_minutes: 30, priority: 'high' });

      const updatedData = {
        name: 'Updated Task',
        duration_minutes: 45,
        priority: 'medium'
      };

      const response = await request(app)
        .put(`/tasks/${task.id}`)
        .send(updatedData);

      expect(response.status).toBe(200);
      expect(response.body.task.name).toBe('Updated Task');
      expect(response.body.task.duration_minutes).toBe(45);
      expect(response.body.task.priority).toBe('medium');
    });

    test('returns 404 for non-existent task', async () => {
      const updatedData = {
        name: 'Updated Task',
        duration_minutes: 45,
        priority: 'medium'
      };

      const response = await request(app)
        .put('/tasks/999')
        .send(updatedData);

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /tasks/:id', () => {
    test('deletes a task', async () => {
      const task = taskService.createTask({ name: 'Task 1', duration_minutes: 30, priority: 'high' });

      const response = await request(app).delete(`/tasks/${task.id}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('deleted');

      const tasks = taskService.getAllTasks();
      expect(tasks).toHaveLength(0);
    });

    test('returns 404 for non-existent task', async () => {
      const response = await request(app).delete('/tasks/999');

      expect(response.status).toBe(404);
    });
  });

  describe('POST /plan', () => {
    beforeEach(() => {
      taskService.createTask({ name: 'Rapor Hazırla', duration_minutes: 45, priority: 'high' });
      taskService.createTask({ name: 'E-posta Cevapla', duration_minutes: 30, priority: 'medium' });
      taskService.createTask({ name: 'Kahve Molası', duration_minutes: 15, priority: 'low' });
    });

    test('generates schedule with default start time', async () => {
      const response = await request(app)
        .post('/plan')
        .send({});

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('schedule');
      expect(response.body.start_time).toBe('09:00');
      expect(response.body.schedule).toHaveLength(3);
      
      expect(response.body.schedule[0]).toBe('09:00–09:45 Rapor Hazırla');
      expect(response.body.schedule[1]).toBe('09:45–10:15 E-posta Cevapla');
      expect(response.body.schedule[2]).toBe('10:15–10:30 Kahve Molası');
    });

    test('generates schedule with custom start time', async () => {
      const response = await request(app)
        .post('/plan')
        .send({ start_time: '14:00' });

      expect(response.status).toBe(200);
      expect(response.body.start_time).toBe('14:00');
      expect(response.body.schedule[0]).toBe('14:00–14:45 Rapor Hazırla');
      expect(response.body.schedule[1]).toBe('14:45–15:15 E-posta Cevapla');
      expect(response.body.schedule[2]).toBe('15:15–15:30 Kahve Molası');
    });

    test('rejects invalid start time format', async () => {
      const response = await request(app)
        .post('/plan')
        .send({ start_time: '9:00' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid start_time format');
    });

    test('handles empty task list', async () => {
      taskService.clearTasks();

      const response = await request(app)
        .post('/plan')
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.schedule).toEqual([]);
      expect(response.body).toHaveProperty('message');
    });

    test('ensures no gaps in schedule', async () => {
      const response = await request(app)
        .post('/plan')
        .send({ start_time: '09:00' });

      expect(response.status).toBe(200);
      
      const schedule = response.body.schedule;
      for (let i = 0; i < schedule.length - 1; i++) {
        const currentEnd = schedule[i].split(' ')[0].split('–')[1];
        const nextStart = schedule[i + 1].split(' ')[0].split('–')[0];
        expect(currentEnd).toBe(nextStart);
      }
    });

    test('ensures no overlaps in schedule', async () => {
      const response = await request(app)
        .post('/plan')
        .send({ start_time: '09:00' });

      expect(response.status).toBe(200);
      
      const schedule = response.body.schedule;
      for (let i = 0; i < schedule.length - 1; i++) {
        const currentEndTime = schedule[i].split(' ')[0].split('–')[1];
        const nextStartTime = schedule[i + 1].split(' ')[0].split('–')[0];
        
        const [currentHours, currentMins] = currentEndTime.split(':').map(Number);
        const [nextHours, nextMins] = nextStartTime.split(':').map(Number);
        
        const currentEndMinutes = currentHours * 60 + currentMins;
        const nextStartMinutes = nextHours * 60 + nextMins;
        
        expect(nextStartMinutes).toBeGreaterThanOrEqual(currentEndMinutes);
      }
    });

    test('respects priority order (high→medium→low)', async () => {
      taskService.clearTasks();
      
      taskService.createTask({ name: 'Low Task', duration_minutes: 30, priority: 'low' });
      taskService.createTask({ name: 'High Task', duration_minutes: 30, priority: 'high' });
      taskService.createTask({ name: 'Medium Task', duration_minutes: 30, priority: 'medium' });

      const response = await request(app)
        .post('/plan')
        .send({ start_time: '09:00' });

      expect(response.status).toBe(200);
      expect(response.body.schedule[0]).toContain('High Task');
      expect(response.body.schedule[1]).toContain('Medium Task');
      expect(response.body.schedule[2]).toContain('Low Task');
    });
  });
});
