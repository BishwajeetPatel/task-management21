import { useState } from 'react'
import { CheckCircle, Archive, Trash2, Edit, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { Badge } from '../ui'
import type { Task } from '../../types'
import { format } from 'date-fns'

interface Props {
  task: Task
  onComplete: (id: number) => void
  onArchive: (id: number) => void
  onDelete: (id: number) => void
  onEdit: (task: Task) => void
}

export default function TaskCard({ task, onComplete, onArchive, onDelete, onEdit }: Props) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge text={task.priority} variant={task.priority} />
            <Badge text={task.status} variant={task.status} />
          </div>
          <h3 className="font-semibold text-gray-900 truncate">{task.title}</h3>
          {task.due_date && (
            <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
              <Clock size={11} />
              <span>Due {format(new Date(task.due_date), 'MMM d, yyyy')}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {task.status !== 'Completed' && (
            <button
              onClick={() => onComplete(task.id)}
              title="Mark complete"
              className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
            >
              <CheckCircle size={16} />
            </button>
          )}
          {task.status !== 'Archived' && (
            <button
              onClick={() => onArchive(task.id)}
              title="Archive"
              className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Archive size={16} />
            </button>
          )}
          <button
            onClick={() => onEdit(task)}
            title="Edit"
            className="p-1.5 text-blue-400 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            title="Delete"
            className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
          </button>
          {task.description && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
        </div>
      </div>
      {expanded && task.description && (
        <p className="text-sm text-gray-600 mt-3 pt-3 border-t border-gray-100 leading-relaxed">
          {task.description}
        </p>
      )}
      <p className="text-xs text-gray-300 mt-2">
        Created {format(new Date(task.created_at), 'MMM d, yyyy')}
      </p>
    </div>
  )
}
