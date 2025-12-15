import { useState, useEffect } from 'react'
import { planApi, taskApi, Plan, Task, ApiError } from '@/services/api'
import Card from '@/components/Card/Card'
import Button from '@/components/Button/Button'
import Input from '@/components/Input/Input'
import LoadingSpinner from '@/components/LoadingSpinner/LoadingSpinner'
import styles from './PlanView.module.css'

export default function PlanView() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      setLoading(true)
      setError(null)
      const [plansData, tasksData] = await Promise.all([planApi.getPlans(), taskApi.getTasks()])
      setPlans(plansData)
      setTasks(tasksData)
      if (plansData.length > 0) {
        setSelectedPlan(plansData[0])
      }
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  async function handleAddPlan(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Plan name is required')
      return
    }

    try {
      setError(null)
      const newPlan = await planApi.createPlan({
        name: name.trim(),
        description: description.trim() || undefined,
        taskIds: [],
      })
      setPlans([...plans, newPlan])
      setSelectedPlan(newPlan)
      setName('')
      setDescription('')
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to create plan')
    }
  }

  async function handleDeletePlan(id: string) {
    if (!window.confirm('Are you sure you want to delete this plan?')) {
      return
    }

    try {
      setError(null)
      await planApi.deletePlan(id)
      const updatedPlans = plans.filter((p) => p.id !== id)
      setPlans(updatedPlans)
      if (selectedPlan?.id === id) {
        setSelectedPlan(updatedPlans[0] || null)
      }
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to delete plan')
    }
  }

  async function handleAddTaskToPlan(taskId: number) {
    if (!selectedPlan) return

    try {
      setError(null)
      const taskIdStr = String(taskId)
      const updatedTaskIds = [...selectedPlan.taskIds, taskIdStr]
      const updatedPlan = await planApi.updatePlan(selectedPlan.id, {
        taskIds: updatedTaskIds,
      })
      setSelectedPlan(updatedPlan)
      setPlans(plans.map((p) => (p.id === selectedPlan.id ? updatedPlan : p)))
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to add task to plan')
    }
  }

  async function handleRemoveTaskFromPlan(taskId: number) {
    if (!selectedPlan) return

    try {
      setError(null)
      const taskIdStr = String(taskId)
      const updatedTaskIds = selectedPlan.taskIds.filter((id) => id !== taskIdStr)
      const updatedPlan = await planApi.updatePlan(selectedPlan.id, {
        taskIds: updatedTaskIds,
      })
      setSelectedPlan(updatedPlan)
      setPlans(plans.map((p) => (p.id === selectedPlan.id ? updatedPlan : p)))
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || 'Failed to remove task from plan')
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  const planTasks = selectedPlan
    ? tasks.filter((t) => selectedPlan.taskIds.includes(String(t.id)))
    : []
  const availableTasks = selectedPlan
    ? tasks.filter((t) => !selectedPlan.taskIds.includes(String(t.id)))
    : []

  return (
    <div className={styles.container}>
      <h2>Plans</h2>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.layout}>
        <div className={styles.sidebar}>
          <Card className={styles.formCard}>
            <h3>Create Plan</h3>
            <form onSubmit={handleAddPlan}>
              <Input
                label="Plan Name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter plan name"
                required
              />
              <Input
                label="Description (optional)"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter plan description"
              />
              <Button type="submit">Create Plan</Button>
            </form>
          </Card>

          <div className={styles.plansList}>
            <h4>Your Plans</h4>
            {plans.length === 0 ? (
              <p className={styles.emptyState}>No plans yet</p>
            ) : (
              plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`${styles.planItem} ${selectedPlan?.id === plan.id ? styles.active : ''}`}
                  onClick={() => setSelectedPlan(plan)}
                >
                  <div className={styles.planItemContent}>
                    <h5>{plan.name}</h5>
                    <p>{plan.taskIds.length} tasks</p>
                  </div>
                  <Button
                    variant="danger"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeletePlan(plan.id)
                    }}
                  >
                    Delete
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.main}>
          {selectedPlan ? (
            <>
              <Card className={styles.planCard}>
                <h3>{selectedPlan.name}</h3>
                {selectedPlan.description && <p>{selectedPlan.description}</p>}
              </Card>

              <div className={styles.content}>
                <div className={styles.section}>
                  <h4>Tasks in Plan ({planTasks.length})</h4>
                  {planTasks.length === 0 ? (
                    <p className={styles.emptyState}>No tasks in this plan yet</p>
                  ) : (
                    <div className={styles.tasksList}>
                      {planTasks.map((task) => (
                        <Card key={task.id} className={styles.taskItem}>
                          <div className={styles.taskItemContent}>
                            <div className={styles.taskItemInfo}>
                              <h5>{task.name}</h5>
                              <p>{task.priority} - {Math.floor(task.duration_minutes / 60)}h {task.duration_minutes % 60}m</p>
                            </div>
                            <Button
                              variant="danger"
                              size="small"
                              onClick={() => handleRemoveTaskFromPlan(task.id)}
                            >
                              Remove
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {availableTasks.length > 0 && (
                  <div className={styles.section}>
                    <h4>Available Tasks ({availableTasks.length})</h4>
                    <div className={styles.tasksList}>
                      {availableTasks.map((task) => (
                        <Card key={task.id} className={styles.taskItem}>
                          <div className={styles.taskItemContent}>
                            <div className={styles.taskItemInfo}>
                              <h5>{task.name}</h5>
                              <p>{task.priority} - {Math.floor(task.duration_minutes / 60)}h {task.duration_minutes % 60}m</p>
                            </div>
                            <Button
                              variant="secondary"
                              size="small"
                              onClick={() => handleAddTaskToPlan(task.id)}
                            >
                              Add
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className={styles.emptyPlaceholder}>
              <p>Create a plan to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
