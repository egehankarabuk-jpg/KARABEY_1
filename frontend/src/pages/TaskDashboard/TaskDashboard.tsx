import { useState, useEffect } from 'react'
import { taskApi, Task, ApiError } from '@/services/api'
import Card from '@/components/Card/Card'
import Button from '@/components/Button/Button'
import Input from '@/components/Input/Input'
import LoadingSpinner from '@/components/LoadingSpinner/LoadingSpinner'
import styles from './TaskDashboard.module.css'

type DurationUnit = 'minutes' | 'hours'

interface TaskDashboardProps {
  onNavigateToPlan?: () => void
}

export default function TaskDashboard({ onNavigateToPlan }: TaskDashboardProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [name, setName] = useState('')
  const [duration, setDuration] = useState('')
  const [durationUnit, setDurationUnit] = useState<DurationUnit>('minutes')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')

  useEffect(() => {
    loadTasks()
  }, [])

  async function loadTasks() {
    try {
      setLoading(true)
      setError(null)
      const data = await taskApi.getTasks()
      setTasks(data)
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Task name is required')
      return
    }

    if (!duration.trim()) {
      setError('Duration is required')
      return
    }

    const durationNum = parseInt(duration, 10)
    if (isNaN(durationNum) || durationNum <= 0) {
      setError('Duration must be a positive number')
      return
    }

    try {
      setError(null)
      setSubmitLoading(true)
      const durationInMinutes =
        durationUnit === 'hours' ? durationNum * 60 : durationNum

      const newTask = await taskApi.createTask({
        name: name.trim(),
        duration_minutes: durationInMinutes,
        priority,
      })
      setTasks([...tasks, newTask])
      setName('')
      setDuration('')
      setDurationUnit('minutes')
      setPriority('medium')
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to create task')
    } finally {
      setSubmitLoading(false)
    }
  }

  async function handleDeleteTask(id: number) {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      setError(null)
      await taskApi.deleteTask(id)
      setTasks(tasks.filter((t) => t.id !== id))
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to delete task')
    }
  }

  function formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min`
    }
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    if (remainingMinutes === 0) {
      return `${hours}h`
    }
    return `${hours}h ${remainingMinutes}m`
  }

  function formatCreatedTime(dateString: string): string {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>Tasks Dashboard</h2>
          <p className={styles.subtitle}>{tasks.length} tasks</p>
        </div>
        <Button onClick={onNavigateToPlan} variant="primary">
          Plan Oluştur
        </Button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <Card className={styles.formCard}>
        <h3>Add New Task</h3>
        <form onSubmit={handleAddTask}>
          <Input
            label="Task Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter task name"
            required
            disabled={submitLoading}
          />

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="duration" className={styles.label}>
                Duration
              </label>
              <div className={styles.durationInput}>
                <input
                  id="duration"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Enter duration"
                  min="1"
                  required
                  disabled={submitLoading}
                  className={styles.numberInput}
                />
                <select
                  value={durationUnit}
                  onChange={(e) =>
                    setDurationUnit(e.target.value as DurationUnit)
                  }
                  className={styles.select}
                  disabled={submitLoading}
                >
                  <option value="minutes">Minutes</option>
                  <option value="hours">Hours</option>
                </select>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="priority" className={styles.label}>
                Priority
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as typeof priority)
                }
                className={styles.select}
                disabled={submitLoading}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <Button type="submit" disabled={submitLoading}>
            {submitLoading ? 'Adding...' : 'Add Task'}
          </Button>
        </form>
      </Card>

      <div className={styles.tasksList}>
        {tasks.length === 0 ? (
          <p className={styles.emptyState}>
            No tasks yet. Create one to get started!
          </p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Duration</th>
                <th>Priority</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td className={styles.nameCell}>{task.name}</td>
                  <td>{formatDuration(task.duration_minutes)}</td>
                  <td>
                    <span
                      className={`${styles.priority} ${styles[`priority_${task.priority}`]}`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td>{formatCreatedTime(task.created_at)}</td>
                  <td>
                    <Button
                      variant="danger"
                      size="small"
                      onClick={() => handleDeleteTask(task.id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
