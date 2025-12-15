const express = require('express');
const cors = require('cors');
const planRoutes = require('./routes/planRoutes');
const taskRoutes = require('./routes/taskRoutes');
const taskService = require('./services/taskService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/plan', planRoutes);
app.use('/tasks', taskRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Task Scheduler API',
    endpoints: {
      'POST /plan': 'Generate a sequential schedule from all tasks',
      'GET /tasks': 'Get all tasks',
      'POST /tasks': 'Create a new task',
      'GET /tasks/:id': 'Get a task by ID',
      'PUT /tasks/:id': 'Update a task',
      'DELETE /tasks/:id': 'Delete a task'
    }
  });
});

taskService.seedTasks();

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Sample tasks loaded: ${taskService.getAllTasks().length}`);
  });
}

module.exports = app;
