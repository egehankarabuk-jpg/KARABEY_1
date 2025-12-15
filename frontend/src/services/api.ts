const API_BASE_URL = '/api'

export interface Task {
  id: number
  name: string
  duration_minutes: number
  priority: 'low' | 'medium' | 'high'
  created_at: string
}

export interface Plan {
  id: string
  name: string
  description?: string
  taskIds: string[]
  createdAt?: string
  updatedAt?: string
}

export interface ApiError {
  message: string
  status?: number
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = {
      message: `API Error: ${response.statusText}`,
      status: response.status,
    }
    try {
      const data = await response.json()
      error.message = data.error || data.message || error.message
    } catch {
      // Continue with default error message
    }
    throw error
  }

  if (response.status === 204) {
    return undefined as T
  }

  const json = await response.json()
  
  // Handle both wrapped { data: T } and unwrapped T responses
  if (json.data !== undefined) {
    return json.data as T
  }
  
  return json as T
}

export const taskApi = {
  async getTasks(): Promise<Task[]> {
    const response = await fetch(`${API_BASE_URL}/tasks`)
    return handleResponse<Task[]>(response)
  },

  async getTask(id: number): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`)
    return handleResponse<Task>(response)
  },

  async createTask(task: Omit<Task, 'id' | 'created_at'>): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(task),
    })
    return handleResponse<Task>(response)
  },

  async updateTask(id: number, task: Partial<Task>): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(task),
    })
    return handleResponse<Task>(response)
  },

  async deleteTask(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
    })
    return handleResponse<void>(response)
  },
}

export const planApi = {
  async getPlans(): Promise<Plan[]> {
    const response = await fetch(`${API_BASE_URL}/plans`)
    return handleResponse<Plan[]>(response)
  },

  async getPlan(id: string): Promise<Plan> {
    const response = await fetch(`${API_BASE_URL}/plans/${id}`)
    return handleResponse<Plan>(response)
  },

  async createPlan(plan: Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>): Promise<Plan> {
    const response = await fetch(`${API_BASE_URL}/plans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(plan),
    })
    return handleResponse<Plan>(response)
  },

  async updatePlan(id: string, plan: Partial<Plan>): Promise<Plan> {
    const response = await fetch(`${API_BASE_URL}/plans/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(plan),
    })
    return handleResponse<Plan>(response)
  },

  async deletePlan(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/plans/${id}`, {
      method: 'DELETE',
    })
    return handleResponse<void>(response)
  },
}
