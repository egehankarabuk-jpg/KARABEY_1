# Task Scheduler API

A backend API for scheduling tasks based on priority with sequential time allocation. Tasks are sorted by priority (high → medium → low) and scheduled sequentially starting from a specified start time with no gaps or overlaps.

## Features

- ✅ Priority-based task scheduling (high → medium → low)
- ✅ Sequential time allocation with no gaps or overlaps
- ✅ Customizable start time (defaults to 09:00)
- ✅ Time arithmetic utilities
- ✅ Full CRUD operations for tasks
- ✅ Comprehensive unit and integration tests
- ✅ RESTful API design

## Installation

```bash
npm install
```

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Run Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

The server will start on port 3000 by default (configurable via `PORT` environment variable).

## API Endpoints

### POST /plan

Generates a sequential schedule from all tasks, sorted by priority.

**Request Body:**
```json
{
  "start_time": "09:00"  // Optional, defaults to "09:00"
}
```

**Response Format:**
```json
{
  "schedule": [
    "09:00–09:45 Rapor Hazırla",
    "09:45–10:15 E-posta Cevapla",
    "10:15–11:15 Toplantı Yap"
  ],
  "start_time": "09:00",
  "task_count": 3,
  "scheduled_count": 3
}
```

**Schedule Entry Format:**
- Each entry: `HH:MM–HH:MM Task Name`
- Time format: 24-hour format with leading zeros (e.g., "09:00", "14:30")
- No gaps between tasks
- No overlapping time slots
- Tasks ordered by priority: high → medium → low

**Response Fields:**
- `schedule`: Array of formatted schedule strings
- `start_time`: The start time used for scheduling
- `task_count`: Total number of tasks in the system
- `scheduled_count`: Number of tasks included in the schedule (excludes tasks with 0 or negative duration)

**Error Responses:**

400 Bad Request - Invalid start_time format:
```json
{
  "error": "Invalid start_time format. Expected HH:MM (e.g., \"09:00\")"
}
```

200 OK - No tasks available:
```json
{
  "schedule": [],
  "message": "No tasks available to schedule"
}
```

**Example Requests:**

```bash
# Generate schedule with default start time (09:00)
curl -X POST http://localhost:3000/plan \
  -H "Content-Type: application/json" \
  -d '{}'

# Generate schedule with custom start time
curl -X POST http://localhost:3000/plan \
  -H "Content-Type: application/json" \
  -d '{"start_time": "14:00"}'
```

### GET /tasks

Get all tasks.

**Response:**
```json
{
  "tasks": [
    {
      "id": 1,
      "name": "Rapor Hazırla",
      "duration_minutes": 45,
      "priority": "high"
    }
  ]
}
```

### POST /tasks

Create a new task.

**Request Body:**
```json
{
  "name": "Rapor Hazırla",
  "duration_minutes": 45,
  "priority": "high"
}
```

**Validation Rules:**
- `name`: Required, must be a string
- `duration_minutes`: Required, must be a non-negative number
- `priority`: Required, must be one of: "high", "medium", "low" (case-insensitive)

**Response:**
```json
{
  "task": {
    "id": 1,
    "name": "Rapor Hazırla",
    "duration_minutes": 45,
    "priority": "high"
  }
}
```

### GET /tasks/:id

Get a task by ID.

**Response:**
```json
{
  "task": {
    "id": 1,
    "name": "Rapor Hazırla",
    "duration_minutes": 45,
    "priority": "high"
  }
}
```

### PUT /tasks/:id

Update a task.

**Request Body:**
```json
{
  "name": "Updated Task Name",
  "duration_minutes": 60,
  "priority": "medium"
}
```

**Response:**
```json
{
  "task": {
    "id": 1,
    "name": "Updated Task Name",
    "duration_minutes": 60,
    "priority": "medium"
  }
}
```

### DELETE /tasks/:id

Delete a task.

**Response:**
```json
{
  "message": "Task deleted successfully"
}
```

## Time Arithmetic Utilities

The application includes a comprehensive set of time arithmetic utilities in `src/utils/scheduleUtils.js`:

### Core Functions

#### `minutesToTime(minutes)`
Converts total minutes to HH:MM format.
```javascript
minutesToTime(545)  // Returns "09:05"
minutesToTime(60)   // Returns "01:00"
```

#### `timeToMinutes(timeStr)`
Converts HH:MM format to total minutes.
```javascript
timeToMinutes("09:05")  // Returns 545
timeToMinutes("01:00")  // Returns 60
```

#### `addMinutesToTime(timeStr, durationMinutes)`
Adds duration to a time string.
```javascript
addMinutesToTime("09:00", 45)  // Returns "09:45"
addMinutesToTime("09:45", 30)  // Returns "10:15"
```

#### `sortTasksByPriority(tasks)`
Sorts tasks by priority (high → medium → low).
```javascript
sortTasksByPriority([
  { name: "Task A", priority: "low" },
  { name: "Task B", priority: "high" },
  { name: "Task C", priority: "medium" }
])
// Returns tasks in order: Task B (high), Task C (medium), Task A (low)
```

#### `buildSchedule(tasks, startTime)`
Builds a sequential schedule with no gaps or overlaps.
```javascript
buildSchedule([
  { name: "Task A", duration_minutes: 45, priority: "high" },
  { name: "Task B", duration_minutes: 30, priority: "medium" }
], "09:00")
// Returns: ["09:00–09:45 Task A", "09:45–10:15 Task B"]
```

#### `isValidTimeFormat(timeStr)`
Validates time string format (HH:MM).
```javascript
isValidTimeFormat("09:00")  // Returns true
isValidTimeFormat("9:00")   // Returns false (missing leading zero)
isValidTimeFormat("25:00")  // Returns false (invalid hour)
```

#### `validateTask(task)`
Validates a task object.
```javascript
validateTask({
  name: "Test Task",
  duration_minutes: 30,
  priority: "high"
})
// Returns: { valid: true }

validateTask({
  name: "Invalid Task",
  duration_minutes: -10,
  priority: "high"
})
// Returns: { valid: false, error: "Task must have a valid duration_minutes (non-negative number)" }
```

## Scheduling Logic

### Priority Order
Tasks are scheduled in the following priority order:
1. **High** priority tasks
2. **Medium** priority tasks
3. **Low** priority tasks

Tasks with the same priority maintain their relative order from the task list.

### Time Allocation
- Schedules start at the specified `start_time` (default: "09:00")
- Each task is allocated its `duration_minutes` sequentially
- No gaps between tasks (end time of one task = start time of next task)
- No overlapping time slots
- Tasks with 0 or negative duration are skipped

### Example

Given tasks:
```json
[
  { "name": "Kahve Molası", "duration_minutes": 15, "priority": "low" },
  { "name": "Rapor Hazırla", "duration_minutes": 45, "priority": "high" },
  { "name": "E-posta Cevapla", "duration_minutes": 30, "priority": "medium" }
]
```

Generated schedule (starting at 09:00):
```json
[
  "09:00–09:45 Rapor Hazırla",      // High priority
  "09:45–10:15 E-posta Cevapla",    // Medium priority
  "10:15–10:30 Kahve Molası"        // Low priority
]
```

## Testing

The project includes comprehensive test coverage:

### Unit Tests (`tests/scheduleUtils.test.js`)
- Time conversion utilities
- Time arithmetic functions
- Priority sorting
- Schedule building with various edge cases
- Input validation

### Integration Tests (`tests/api.test.js`)
- All API endpoints
- Request/response validation
- Error handling
- Schedule generation with various scenarios
- Gap and overlap verification

Run tests with:
```bash
npm test
```

View coverage report in `coverage/` directory after running tests.

## Project Structure

```
.
├── src/
│   ├── server.js                  # Main application entry point
│   ├── controllers/
│   │   ├── planController.js      # Plan endpoint logic
│   │   └── taskController.js      # Task CRUD logic
│   ├── routes/
│   │   ├── planRoutes.js          # Plan routes
│   │   └── taskRoutes.js          # Task routes
│   ├── services/
│   │   └── taskService.js         # Task data management
│   └── utils/
│       └── scheduleUtils.js       # Time arithmetic & scheduling utilities
├── tests/
│   ├── scheduleUtils.test.js      # Unit tests
│   └── api.test.js                # Integration tests
├── package.json
├── .gitignore
└── README.md
```

## Sample Data

The application seeds with sample Turkish tasks on startup:
- Rapor Hazırla (45 minutes, high priority)
- E-posta Cevapla (30 minutes, medium priority)
- Toplantı Yap (60 minutes, high priority)
- Kod İncele (90 minutes, medium priority)
- Kahve Molası (15 minutes, low priority)

## Technical Details

- **Runtime**: Node.js
- **Framework**: Express.js
- **Testing**: Jest with Supertest
- **Data Storage**: In-memory (easily replaceable with database)
- **API Style**: RESTful
- **Time Format**: 24-hour format (HH:MM)

## Future Enhancements

- Database integration (PostgreSQL, MongoDB, etc.)
- Authentication and authorization
- Task dependencies and constraints
- Break time allocation
- Multiple schedule strategies
- Export schedules to various formats (iCal, Google Calendar, etc.)
- Web frontend integration

## License

ISC
