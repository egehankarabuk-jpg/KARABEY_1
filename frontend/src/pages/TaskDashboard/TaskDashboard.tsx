import { useState, useEffect } from 'react'
import { taskApi, Task, ApiError } from '@/services/api'
import Card from '@/components/Card/Card'
import Button from '@/components/Button/Button'
import Input from '@/components/Input/Input'
import LoadingSpinner from '@/components/LoadingSpinner/LoadingSpinner'
import styles from './TaskDashboard.module.css'

export default function TaskDashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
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
    if (!title.trim()) {
      setError('Task title is required')
      return
    }

    try {
      setError(null)
      const newTask = await taskApi.createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        completed: false,
      })
      setTasks([...tasks, newTask])
      setTitle('')
      setDescription('')
      setPriority('medium')
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to create task')
    }
  }

  async function handleToggleTask(id: string) {
    try {
      setError(null)
      const updatedTask = await taskApi.toggleTaskComplete(id)
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)))
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to update task')
    }
  }

  async function handleDeleteTask(id: string) {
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

  if (loading) {
    return <LoadingSpinner />
  }

  const completedCount = tasks.filter((t) => t.completed).length
  const totalCount = tasks.length

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>My Tasks</h2>
          <p className={styles.subtitle}>
            {completedCount} of {totalCount} completed
          </p>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <Card className={styles.formCard}>
        <h3>Add New Task</h3>
        <form onSubmit={handleAddTask}>
          <Input
            label="Title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            required
          />
          <Input
            label="Description (optional)"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description"
          />
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="priority" className={styles.label}>
                Priority
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
                className={styles.select}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <Button type="submit">Add Task</Button>
        </form>
      </Card>

      <div className={styles.tasksList}>
        {tasks.length === 0 ? (
          <p className={styles.emptyState}>No tasks yet. Create one to get started!</p>
        ) : (
          tasks.map((task) => (
            <Card key={task.id} className={styles.taskCard}>
              <div className={styles.taskContent}>
                <div className={styles.taskMain}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id)}
                    className={styles.checkbox}
                  />
                  <div className={styles.taskInfo}>
                    <h4 className={`${styles.taskTitle} ${task.completed ? styles.completed : ''}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className={styles.taskDescription}>{task.description}</p>
                    )}
                  </div>
                </div>
                <div className={styles.taskMeta}>
                  {task.priority && (
                    <span className={`${styles.priority} ${styles[`priority_${task.priority}`]}`}>
                      {task.priority}
                    </span>
                  )}
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
