import { useEffect, useState } from 'react'
import { useTaskStore } from '../store/taskStore'
import { Plus } from 'lucide-react'
import TaskCard from '../components/tasks/TaskCard'
import TaskFiltersBar from '../components/tasks/TaskFiltersBar'
import TaskFormModal from '../components/tasks/TaskFormModal'
import Pagination from '../components/tasks/Pagination'
import { EmptyState, Spinner, ErrorMessage } from '../components/ui'
import type { Task } from '../types'

export default function TasksPage() {
  const { tasks, totalPages, loading, error, filters, setFilters, fetchTasks, createTask, updateTask, deleteTask, completeTask, archiveTask, clearError } = useTaskStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchTasks()
  }, [filters])

  function openCreate() {
    setEditTask(null)
    setModalOpen(true)
  }

  function openEdit(task: Task) {
    setEditTask(task)
    setModalOpen(true)
  }

  async function handleSubmit(payload: Partial<Task>) {
    setSubmitting(true)
    try {
      if (editTask) {
        await updateTask(editTask.id, payload)
      } else {
        await createTask(payload)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-500 text-sm mt-1">Manage and track all your tasks</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          New Task
        </button>
      </div>

      <TaskFiltersBar filters={filters} onChange={setFilters} />

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description="Create your first task or adjust your filters"
          action={
            <button onClick={openCreate} className="btn-primary flex items-center gap-2">
              <Plus size={16} /> Create Task
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={completeTask}
              onArchive={archiveTask}
              onDelete={deleteTask}
              onEdit={openEdit}
            />
          ))}
        </div>
      )}

      <Pagination
        page={filters.page}
        totalPages={totalPages}
        onPageChange={(p) => setFilters({ page: p })}
      />

      <TaskFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); clearError() }}
        onSubmit={handleSubmit}
        initialData={editTask}
        loading={submitting}
      />
    </div>
  )
}
