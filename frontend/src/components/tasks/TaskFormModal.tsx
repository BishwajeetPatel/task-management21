import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Modal, Spinner } from '../ui'
import type { Task } from '../../types'

interface FormValues {
  title: string
  description: string
  priority: 'Low' | 'Medium' | 'High'
  status: 'Pending' | 'Completed' | 'Archived'
  due_date: string
}

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (data: Partial<Task>) => Promise<void>
  initialData?: Task | null
  loading?: boolean
}

export default function TaskFormModal({ open, onClose, onSubmit, initialData, loading }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>()

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        description: initialData.description ?? '',
        priority: initialData.priority,
        status: initialData.status,
        due_date: initialData.due_date ? initialData.due_date.split('T')[0] : '',
      })
    } else {
      reset({ title: '', description: '', priority: 'Medium', status: 'Pending', due_date: '' })
    }
  }, [initialData, open, reset])

  async function handleFormSubmit(values: FormValues) {
    const payload: Partial<Task> = {
      title: values.title,
      description: values.description || undefined,
      priority: values.priority,
      status: values.status,
      due_date: values.due_date ? new Date(values.due_date).toISOString() : undefined,
    }
    await onSubmit(payload)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initialData ? 'Edit Task' : 'Create Task'}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            {...register('title', { required: 'Title is required', minLength: { value: 1, message: 'Title cannot be empty' } })}
            className="input-field"
            placeholder="Enter task title"
          />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            className="input-field resize-none"
            placeholder="Optional description"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select {...register('priority')} className="input-field">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select {...register('status')} className="input-field">
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
          <input type="date" {...register('due_date')} className="input-field" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading && <Spinner size="sm" />}
            {initialData ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
