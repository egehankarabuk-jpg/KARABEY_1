# Task Management Backend

A Node.js/Express backend server for managing tasks with SQLite database.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env` as needed (defaults are provided).

## Running the Server

### Development

Run with hot-reload using ts-node:
```bash
npm run dev
```

### Production

Build and run:
```bash
npm run build
npm start
```

Or use the convenient serve script:
```bash
npm run serve
```

The server will start on the port specified in `.env` (default: 3000).

## Database

The application automatically initializes a SQLite database with the following schema:

### Tasks Table

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, auto-increment |
| name | TEXT | Task name (required) |
| duration_minutes | INTEGER | Duration in minutes (required) |
| priority | TEXT | Priority level: 'low', 'medium', 'high' (required) |
| created_at | DATETIME | Timestamp of creation (auto-set) |

## API Endpoints

### GET /api/tasks

List all tasks.

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Task name",
      "duration_minutes": 30,
      "priority": "high",
      "created_at": "2024-01-01T12:00:00"
    }
  ]
}
```

### POST /api/tasks

Create a new task.

**Request Body:**
```json
{
  "name": "Task name",
  "duration_minutes": 30,
  "priority": "high"
}
```

**Validations:**
- `name`: Required, non-empty string
- `duration_minutes`: Required, positive number
- `priority`: Required, one of 'low', 'medium', 'high'

**Response:**
```json
{
  "data": {
    "id": 1,
    "name": "Task name",
    "duration_minutes": 30,
    "priority": "high",
    "created_at": "2024-01-01T12:00:00"
  }
}
```

**Status Codes:**
- 201: Task created successfully
- 400: Validation error
- 500: Server error

### DELETE /api/tasks/:id

Delete a task by ID.

**Response:**
```json
{
  "data": {
    "message": "Task deleted successfully"
  }
}
```

**Status Codes:**
- 200: Task deleted successfully
- 404: Task not found
- 500: Server error

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok"
}
```

## Project Structure

```
.
├── src/
│   ├── index.ts           # Main application entry point
│   ├── db.ts              # Database initialization and connection
│   ├── types.ts           # TypeScript type definitions
│   └── routes/
│       └── tasks.ts       # Task endpoints
├── dist/                  # Compiled JavaScript (generated)
├── db/                    # Database files (created at runtime)
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── .env.example           # Environment variables template
├── .gitignore            # Git ignore rules
└── README.md             # This file
```

## Development Notes

- TypeScript is used for type safety
- Express.js provides the HTTP server
- better-sqlite3 is used for the database (synchronous API)
- dotenv is used for environment configuration
- ts-node allows running TypeScript directly during development
