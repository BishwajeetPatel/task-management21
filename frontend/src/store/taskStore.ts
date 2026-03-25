import { create } from 'zustand'
import type { Task, PaginatedResponse, TaskFilters } from '../types'
import { taskService } from '../services/taskService'

interface TaskState {
  tasks: Task[]
  total: number
  totalPages: number
  loading: boolean
  error: string | null
  filters: TaskFilters
  setFilters: (f: Partial<TaskFilters>) => void
  fetchTasks: () => Promise<void>
  createTask: (payload: Partial<Task>) => Promise<void>
  updateTask: (id: number, payload: Partial<Task>) => Promise<void>
  deleteTask: (id: number) => Promise<void>
  completeTask: (id: number) => Promise<void>
  archiveTask: (id: number) => Promise<void>
  clearError: () => void
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  total: 0,
  totalPages: 0,
  loading: false,
  error: null,
  filters: { page: 1, page_size: 10 },

  setFilters: (f) => {
    set((s) => ({ filters: { ...s.filters, ...f } }))
  },

  fetchTasks: async () => {
    set({ loading: true, error: null })
    try {
      const res: PaginatedResponse<Task> = await taskService.getTasks(get().filters)
      set({ tasks: res.items, total: res.total, totalPages: res.total_pages, loading: false })
    } catch {
      set({ error: 'Failed to load tasks', loading: false })
    }
  },

  createTask: async (payload) => {
    set({ loading: true, error: null })
    try {
      await taskService.createTask(payload)
      await get().fetchTasks()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Failed to create task'
      set({ error: msg, loading: false })
      throw err
    }
  },

  updateTask: async (id, payload) => {
    set({ loading: true, error: null })
    try {
      await taskService.updateTask(id, payload)
      await get().fetchTasks()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Failed to update task'
      set({ error: msg, loading: false })
      throw err
    }
  },

  deleteTask: async (id) => {
    set({ loading: true, error: null })
    try {
      await taskService.deleteTask(id)
      await get().fetchTasks()
    } catch {
      set({ error: 'Failed to delete task', loading: false })
    }
  },

  completeTask: async (id) => {
    try {
      await taskService.completeTask(id)
      await get().fetchTasks()
    } catch {
      set({ error: 'Failed to complete task' })
    }
  },

  archiveTask: async (id) => {
    try {
      await taskService.archiveTask(id)
      await get().fetchTasks()
    } catch {
      set({ error: 'Failed to archive task' })
    }
  },

  clearError: () => set({ error: null }),
}))
