import express from 'express';
import dotenv from 'dotenv';
import { initializeDatabase } from './db.js';
import tasksRouter from './routes/tasks.js';
import planRouter from './routes/plan.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Initialize database
initializeDatabase();

// Routes
app.use('/api/tasks', tasksRouter);
app.use('/api/plan', planRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
