# Frontend-Backend Integration Guide

This document explains how the React frontend integrates with the Node.js/Express backend.

## API Communication Flow

### Development Setup
The frontend development server (`http://localhost:5173`) automatically proxies API requests to the backend (`http://localhost:3000`).

**Vite Proxy Configuration** (in `vite.config.ts`):
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true,
  },
},
```

When the frontend makes a request to `/api/tasks`, Vite forwards it to `http://localhost:3000/api/tasks`.

### Production Setup
In production, the frontend static files are served separately from the backend API. You would:
1. Build the frontend: `npm run build` → outputs to `dist/`
2. Deploy static files to a CDN or web server
3. The frontend would make API calls directly to your backend server (e.g., `https://api.yourdomain.com`)

## API Service Layer

### Location
`frontend/src/services/api.ts`

### Usage Example
```typescript
import { taskApi, planApi } from '@/services/api'

// Get all tasks
const tasks = await taskApi.getTasks()

// Create a task
const newTask = await taskApi.createTask({
  title: 'My Task',
  description: 'Task description',
  priority: 'high',
  completed: false,
})

// Update a task
const updated = await taskApi.updateTask(taskId, {
  completed: true,
})

// Delete a task
await taskApi.deleteTask(taskId)

// Work with plans
const plans = await planApi.getPlans()
const newPlan = await planApi.createPlan({
  name: 'Q1 Goals',
  description: 'Q1 planning',
  taskIds: [taskId1, taskId2],
})
```

## Expected Backend Response Format

### Task Object
```json
{
  "id": "uuid-string",
  "title": "Task Title",
  "description": "Optional description",
  "completed": false,
  "priority": "medium",
  "dueDate": "2024-12-31",
  "createdAt": "2023-12-15T10:00:00Z",
  "updatedAt": "2023-12-15T10:00:00Z"
}
```

### Plan Object
```json
{
  "id": "uuid-string",
  "name": "Plan Name",
  "description": "Optional description",
  "taskIds": ["task-id-1", "task-id-2"],
  "createdAt": "2023-12-15T10:00:00Z",
  "updatedAt": "2023-12-15T10:00:00Z"
}
```

### Error Response
```json
{
  "message": "Error description",
  "status": 400
}
```

## Backend Endpoints Required

The frontend expects the following endpoints to be implemented:

### Task Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks/:id` | Get single task |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Plan Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/plans` | List all plans |
| GET | `/api/plans/:id` | Get single plan |
| POST | `/api/plans` | Create plan |
| PUT | `/api/plans/:id` | Update plan |
| DELETE | `/api/plans/:id` | Delete plan |

## Request/Response Details

### Create Task
**Request:**
```json
POST /api/tasks
{
  "title": "string",
  "description": "string (optional)",
  "priority": "low | medium | high",
  "completed": false,
  "dueDate": "string (optional, ISO date format)"
}
```

**Response:**
```json
{
  "id": "generated-uuid",
  "title": "string",
  "description": "string",
  "priority": "low | medium | high",
  "completed": false,
  "dueDate": "string",
  "createdAt": "ISO timestamp",
  "updatedAt": "ISO timestamp"
}
```

### Create Plan
**Request:**
```json
POST /api/plans
{
  "name": "string",
  "description": "string (optional)",
  "taskIds": ["task-id-1", "task-id-2"]
}
```

**Response:**
```json
{
  "id": "generated-uuid",
  "name": "string",
  "description": "string",
  "taskIds": ["task-id-1", "task-id-2"],
  "createdAt": "ISO timestamp",
  "updatedAt": "ISO timestamp"
}
```

### Update Task
**Request:**
```json
PUT /api/tasks/:id
{
  "title": "string (optional)",
  "description": "string (optional)",
  "priority": "low | medium | high (optional)",
  "completed": "boolean (optional)",
  "dueDate": "string (optional)"
}
```

**Response:** Updated task object (same as Create Task response)

### Update Plan
**Request:**
```json
PUT /api/plans/:id
{
  "name": "string (optional)",
  "description": "string (optional)",
  "taskIds": ["task-id-1", "task-id-2"] (optional)
}
```

**Response:** Updated plan object (same as Create Plan response)

## Error Handling

The API service handles errors automatically. Any HTTP error (non-2xx status) throws an `ApiError`:

```typescript
export interface ApiError {
  message: string
  status?: number
}
```

### Example Usage
```typescript
try {
  const task = await taskApi.createTask(taskData)
} catch (error) {
  const apiError = error as ApiError
  console.error(`Error (${apiError.status}): ${apiError.message}`)
}
```

## Running Together

### Terminal 1 - Backend
```bash
cd backend
npm install
npm run dev
# Backend runs on http://localhost:3000
```

### Terminal 2 - Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
# Vite proxy automatically forwards /api requests to backend
```

Open `http://localhost:5173` in your browser. The frontend will automatically communicate with the backend.

## CORS Configuration

The backend should allow CORS requests from the frontend. In development:
```javascript
// Express app with CORS
const cors = require('cors')
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}))
```

## Authentication/Authorization

Currently, the frontend makes unauthenticated requests to the backend. If you add authentication:

1. **Backend**: Implement authentication (JWT, sessions, etc.)
2. **Frontend**: Update `api.ts` to include auth headers:
```typescript
async function handleResponse<T>(response: Response): Promise<T> {
  // Get token from localStorage or context
  const token = localStorage.getItem('authToken')
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
  
  // Use headers in fetch requests...
}
```

## Testing the Integration

### Manual Testing
1. Start both servers
2. Open http://localhost:5173
3. Use the UI to create tasks and plans
4. Check backend database to verify data persistence
5. Check browser Network tab in DevTools to see API calls

### Example Test Flow
1. Create a task "Buy groceries" with priority "high"
2. Create a plan "Weekly shopping"
3. Add the task to the plan
4. Mark task as complete
5. Verify data appears correctly in both frontend and backend

## Debugging

### Frontend Issues
- Check browser console for errors
- Use Network tab to see API requests/responses
- Verify backend is running on http://localhost:3000

### Backend Issues
- Check server logs
- Verify database is accessible
- Test endpoints directly with curl or Postman

### Connection Issues
```bash
# Test if backend is accessible
curl -s http://localhost:3000/api/tasks

# Check if frontend can reach backend through proxy
# Open http://localhost:5173 and check Network tab
```

## Performance Considerations

### Frontend Optimizations
- API service layer minimizes duplicate requests
- CSS modules are scoped and optimized
- Production build uses code splitting

### Backend Optimizations
- Implement pagination for task/plan lists
- Add database indexing on frequently queried fields
- Consider caching for frequently accessed data

## Future Enhancements

Potential improvements:
1. Add authentication/authorization
2. Implement real-time updates (WebSockets)
3. Add infinite scroll pagination
4. Implement search and filtering
5. Add bulk operations
6. Implement optimistic UI updates
7. Add file upload for task attachments
