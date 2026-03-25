import type { TaskFilters, Priority, TaskStatus } from '../../types'

interface Props {
  filters: TaskFilters
  onChange: (f: Partial<TaskFilters>) => void
}

export default function TaskFiltersBar({ filters, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        value={filters.priority ?? ''}
        onChange={(e) => onChange({ priority: (e.target.value as Priority) || undefined, page: 1 })}
        className="input-field w-36"
      >
        <option value="">All Priorities</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <select
        value={filters.status ?? ''}
        onChange={(e) => onChange({ status: (e.target.value as TaskStatus) || undefined, page: 1 })}
        className="input-field w-36"
      >
        <option value="">All Statuses</option>
        <option value="Pending">Pending</option>
        <option value="Completed">Completed</option>
        <option value="Archived">Archived</option>
      </select>

      <input
        type="date"
        value={filters.due_date_from ?? ''}
        onChange={(e) => onChange({ due_date_from: e.target.value || undefined, page: 1 })}
        className="input-field w-40"
        placeholder="From date"
      />
      <input
        type="date"
        value={filters.due_date_to ?? ''}
        onChange={(e) => onChange({ due_date_to: e.target.value || undefined, page: 1 })}
        className="input-field w-40"
        placeholder="To date"
      />

      <button
        onClick={() => onChange({ priority: undefined, status: undefined, due_date_from: undefined, due_date_to: undefined, page: 1 })}
        className="btn-secondary text-sm"
      >
        Clear Filters
      </button>
    </div>
  )
}
