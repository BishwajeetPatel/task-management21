import api from './api'
import type { Task, TaskHistory, PaginatedResponse, TaskFilters, Feedback } from '../types'

export const taskService = {
  async getTasks(filters: TaskFilters): Promise<PaginatedResponse<Task>> {
    const params: Record<string, unknown> = { page: filters.page, page_size: filters.page_size }
    if (filters.priority) params.priority = filters.priority
    if (filters.status) params.status = filters.status
    if (filters.due_date_from) params.due_date_from = filters.due_date_from
    if (filters.due_date_to) params.due_date_to = filters.due_date_to
    const { data } = await api.get<PaginatedResponse<Task>>('/tasks', { params })
    return data
  },

  async getTask(id: number): Promise<Task> {
    const { data } = await api.get<Task>(`/tasks/${id}`)
    return data
  },

  async createTask(payload: Partial<Task>): Promise<Task> {
    const { data } = await api.post<Task>('/tasks', payload)
    return data
  },

  async updateTask(id: number, payload: Partial<Task>): Promise<Task> {
    const { data } = await api.put<Task>(`/tasks/${id}`, payload)
    return data
  },

  async deleteTask(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`)
  },

  async completeTask(id: number): Promise<Task> {
    const { data } = await api.patch<Task>(`/tasks/${id}/complete`)
    return data
  },

  async archiveTask(id: number): Promise<Task> {
    const { data } = await api.patch<Task>(`/tasks/${id}/archive`)
    return data
  },

  async getTaskHistory(id: number): Promise<TaskHistory[]> {
    const { data } = await api.get<TaskHistory[]>(`/tasks/${id}/history`)
    return data
  },

  async createFeedback(comment: string, rating: number, task_id?: number): Promise<Feedback> {
    const { data } = await api.post<Feedback>('/feedback', { comment, rating, task_id })
    return data
  },
}
