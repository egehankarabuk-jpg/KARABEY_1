# Task Planner Frontend

A modern React frontend for the Task Planner application built with Vite, TypeScript, and CSS Modules.

## Features

- **Task Dashboard**: Create, view, complete, and delete tasks with priority levels
- **Plan Management**: Organize tasks into plans
- **Responsive Design**: Mobile-friendly UI
- **API Integration**: Clean service layer for backend communication
- **Type Safe**: Full TypeScript support
- **Fast Development**: Vite for instant HMR

## Project Structure

```
frontend/
├── src/
│   ├── components/           # Shared UI components
│   │   ├── Button/
│   │   ├── Card/
│   │   ├── Header/
│   │   ├── Input/
│   │   └── LoadingSpinner/
│   ├── pages/               # Page components
│   │   ├── TaskDashboard/   # Tasks CRUD page
│   │   └── PlanView/        # Plans management page
│   ├── services/            # API service layer
│   │   └── api.ts          # API client for tasks and plans
│   ├── styles/             # Global styles
│   │   └── global.css
│   ├── App.tsx             # Main app component with routing
│   └── main.tsx            # Entry point
├── index.html              # HTML template
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies and scripts
```

## Getting Started

### Prerequisites

- Node.js 16+ or 18+
- npm or yarn

### Installation

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install
```

### Development

```bash
# Start the development server
npm run dev

# The app will be available at http://localhost:5173
```

The development server includes:
- Hot Module Replacement (HMR) for instant updates
- API proxy to `http://localhost:3000` (configured in vite.config.ts)

### Building for Production

```bash
# Build the project
npm run build

# The optimized build will be in the dist/ directory
```

### Preview Production Build

```bash
# Preview the production build locally
npm run preview
```

### Type Checking

```bash
# Run TypeScript type checking
npm run type-check
```

## API Configuration

The frontend communicates with the backend via the `/api` endpoint. The Vite dev server is configured to proxy API requests to `http://localhost:3000`.

### API Service

The API service layer is located in `src/services/api.ts` and provides:

#### Task API
- `taskApi.getTasks()` - Get all tasks
- `taskApi.getTask(id)` - Get a specific task
- `taskApi.createTask(task)` - Create a new task
- `taskApi.updateTask(id, updates)` - Update a task
- `taskApi.deleteTask(id)` - Delete a task
- `taskApi.toggleTaskComplete(id)` - Toggle task completion status

#### Plan API
- `planApi.getPlans()` - Get all plans
- `planApi.getPlan(id)` - Get a specific plan
- `planApi.createPlan(plan)` - Create a new plan
- `planApi.updatePlan(id, updates)` - Update a plan
- `planApi.deletePlan(id)` - Delete a plan

### Expected Backend Endpoints

The frontend expects the following backend endpoints:

```
GET    /api/tasks              - List all tasks
GET    /api/tasks/:id          - Get task by ID
POST   /api/tasks              - Create new task
PUT    /api/tasks/:id          - Update task
DELETE /api/tasks/:id          - Delete task

GET    /api/plans              - List all plans
GET    /api/plans/:id          - Get plan by ID
POST   /api/plans              - Create new plan
PUT    /api/plans/:id          - Update plan
DELETE /api/plans/:id          - Delete plan
```

## Running Frontend and Backend Together

### Terminal 1 - Backend
```bash
cd /path/to/project/backend
npm install
npm run dev
```

The backend should run on `http://localhost:3000`

### Terminal 2 - Frontend
```bash
cd /path/to/project/frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Styling

The project uses **CSS Modules** for component styling. Each component has its own `.module.css` file for scoped styling.

### Global Styles

Global styles are defined in `src/styles/global.css` and include:
- CSS reset
- Base typography styles
- Color scheme
- Form element styling

### Component Styles

Each component has a corresponding CSS Module for component-specific styles, ensuring no style conflicts and better maintainability.

## Component Documentation

### Button
```tsx
<Button 
  variant="primary" | "secondary" | "danger"
  size="small" | "medium" | "large"
  onClick={handler}
>
  Click me
</Button>
```

### Card
```tsx
<Card>
  <h3>Card Title</h3>
  <p>Card content goes here</p>
</Card>
```

### Input
```tsx
<Input
  label="Task Name"
  type="text"
  value={value}
  onChange={handler}
  error={errorMessage}
  placeholder="Enter text"
/>
```

### LoadingSpinner
```tsx
<LoadingSpinner />
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- **Lazy Loading**: Page components are ready for code splitting
- **Tree Shaking**: Unused code is automatically removed in production builds
- **Asset Optimization**: Images and other assets are optimized during build
- **CSS Minification**: Styles are minified in production

## Environment Variables

Currently, the frontend does not require environment variables as the API proxy is configured in `vite.config.ts`. For custom configurations, add a `.env` file:

```
VITE_API_BASE_URL=http://localhost:3000
```

## Troubleshooting

### Port Already in Use
If port 5173 is already in use, Vite will automatically use the next available port. You can also specify a custom port:

```bash
npm run dev -- --port 3001
```

### API Connection Issues
- Ensure the backend is running on `http://localhost:3000`
- Check the browser console for error messages
- Verify the API proxy configuration in `vite.config.ts`

### Build Issues
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf .vite`
- Run type check: `npm run type-check`

## Dependencies

### Runtime
- **react** (^18.2.0) - UI framework
- **react-dom** (^18.2.0) - React DOM binding

### Development
- **vite** (^5.0.8) - Build tool
- **@vitejs/plugin-react** (^4.2.1) - React plugin for Vite
- **typescript** (^5.3.3) - TypeScript compiler
- **@types/react** - Type definitions for React
- **@types/react-dom** - Type definitions for React DOM

## Scripts Summary

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run type-check` | Run TypeScript type checking |

## License

Part of the Task Planner application project.
