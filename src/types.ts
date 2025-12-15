export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  name: string;
  duration_minutes: number;
  priority: Priority;
  created_at: string;
}

export interface CreateTaskRequest {
  name: string;
  duration_minutes: number;
  priority: Priority;
}

export interface ErrorResponse {
  error: string;
}

export interface SuccessResponse<T> {
  data: T;
}
