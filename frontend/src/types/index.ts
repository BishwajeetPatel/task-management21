export type Priority = 'Low' | 'Medium' | 'High'
export type TaskStatus = 'Pending' | 'Completed' | 'Archived'
export type ActionType = 'created' | 'updated' | 'completed' | 'deleted' | 'archived'

export interface User {
  id: number
  name: string
  email: string
  created_at: string
}

export interface Task {
  id: number
  user_id: number
  title: string
  description: string | null
  priority: Priority
  status: TaskStatus
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface TaskHistory {
  id: number
  task_id: number
  action_type: ActionType
  previous_state: Record<string, unknown> | null
  timestamp: string
}

export interface Feedback {
  id: number
  user_id: number
  task_id: number | null
  comment: string
  rating: number
  created_at: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface DailyCompletion {
  date: string
  count: number
}

export interface PriorityDistribution {
  priority: string
  count: number
}

export interface Analytics {
  total_tasks: number
  completed_tasks: number
  pending_tasks: number
  archived_tasks: number
  completion_percentage: number
  tasks_completed_per_day: DailyCompletion[]
  tasks_completed_per_week: DailyCompletion[]
  tasks_completed_per_month: DailyCompletion[]
  most_productive_day: string | null
  average_completion_time_hours: number | null
  priority_distribution: PriorityDistribution[]
  productivity_score: number
  productivity_score_breakdown: Record<string, string | number>
}

export interface TaskFilters {
  priority?: Priority
  status?: TaskStatus
  due_date_from?: string
  due_date_to?: string
  page: number
  page_size: number
}
