# Task Planner

A full-stack task planning application with a Node.js/Express backend and React frontend.

## Project Overview

This project consists of two main parts:

- **Backend** (Node.js + Express + SQLite): REST API for task and plan management
- **Frontend** (React + Vite + TypeScript): Modern web UI for task planning

## Getting Started

### Prerequisites

- Node.js 16+ or 18+
- npm or yarn
- Git

### Installation

Clone the repository and install dependencies for both frontend and backend:

```bash
# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

## Running the Application

The application requires both the backend and frontend to be running simultaneously for full functionality.

### Option 1: Two Terminal Windows (Recommended for Development)

#### Terminal 1 - Start the Backend
```bash
cd backend
npm run dev
```

The backend API will start on `http://localhost:3000`

#### Terminal 2 - Start the Frontend
```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`

The frontend's development server automatically proxies API requests to the backend.

### Option 2: Sequential Startup (for Testing)

If you prefer to start them sequentially:

```bash
# Build and start backend
cd backend
npm install
npm run dev &

# Build and start frontend (in a new terminal)
cd frontend
npm install
npm run dev
```

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── db/
│   │   ├── utils/
│   │   └── app.ts
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── README.md
└── README.md (this file)
```

## Frontend Documentation

For detailed information about the frontend, see [frontend/README.md](./frontend/README.md)

Key information:
- Frontend uses React 18, Vite, and TypeScript
- Features include Task Dashboard and Plan Management pages
- API service layer for backend communication
- CSS Modules for component styling
- Responsive design with mobile support

### Frontend Structure
- **Components**: Reusable UI components (Button, Card, Input, Header, LoadingSpinner)
- **Pages**: Full-page components (TaskDashboard, PlanView)
- **Services**: API client for backend communication
- **Styles**: Global styles and CSS modules

## Backend Documentation

For detailed information about the backend, see [backend/README.md](./backend/README.md)

## Features

### Task Management
- ✅ Create tasks with title, description, and priority
- ✅ View all tasks in a dashboard
- ✅ Mark tasks as complete/incomplete
- ✅ Delete tasks
- ✅ Filter and organize tasks

### Plan Management
- ✅ Create named plans for task organization
- ✅ Add tasks to plans
- ✅ Remove tasks from plans
- ✅ Delete plans
- ✅ View plan details with associated tasks

## API Endpoints

### Tasks
```
GET    /api/tasks              # List all tasks
POST   /api/tasks              # Create a new task
GET    /api/tasks/:id          # Get a specific task
PUT    /api/tasks/:id          # Update a task
DELETE /api/tasks/:id          # Delete a task
```

### Plans
```
GET    /api/plans              # List all plans
POST   /api/plans              # Create a new plan
GET    /api/plans/:id          # Get a specific plan
PUT    /api/plans/:id          # Update a plan
DELETE /api/plans/:id          # Delete a plan
```

## Development

### Frontend Development
```bash
cd frontend
npm run dev        # Start dev server with HMR
npm run build      # Build for production
npm run type-check # Run TypeScript type checking
```

### Backend Development
```bash
cd backend
npm run dev        # Start dev server with auto-reload
npm run build      # Build for production
npm run type-check # Run TypeScript type checking
```

## Production Build

### Build Both Projects
```bash
# Build backend
cd backend
npm run build

# Build frontend
cd frontend
npm run build

# Frontend dist will be in frontend/dist/
# Backend dist will be in backend/dist/
```

### Running Production Build

For production deployment, you would typically:
1. Serve the frontend static files from a CDN or web server
2. Run the backend API server

```bash
# Backend
cd backend
npm run build
npm start

# Frontend (static files would be served separately)
# The dist/ folder contains the optimized production build
```

## Troubleshooting

### Backend Issues
- Ensure SQLite database is properly initialized
- Check that port 3000 is available
- See [backend/README.md](./backend/README.md) for detailed troubleshooting

### Frontend Issues
- Ensure backend is running before starting frontend
- Check port 5173 is available (Vite will use next available if not)
- See [frontend/README.md](./frontend/README.md) for detailed troubleshooting

### API Connection Issues
- Verify backend is running on `http://localhost:3000`
- Check browser console for error messages
- Ensure CORS is properly configured

## Environment Variables

Create `.env` files in respective directories if needed:

### Backend (.env in backend/)
```
PORT=3000
NODE_ENV=development
DATABASE_PATH=./task.db
```

### Frontend (.env in frontend/)
```
VITE_API_BASE_URL=http://localhost:3000
```

## Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Test both frontend and backend
4. Commit with clear messages
5. Push to your branch

## License

This project is part of the Task Planner application.

## Support

For issues or questions:
1. Check the specific README in frontend/ or backend/
2. Review API documentation
3. Check browser console for frontend errors
4. Check server logs for backend errors
