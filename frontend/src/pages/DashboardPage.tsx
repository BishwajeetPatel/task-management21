import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { analyticsService } from '../services/analyticsService'
import { taskService } from '../services/taskService'
import type { Analytics, Task } from '../types'
import { StatCard, Spinner, Badge } from '../components/ui'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'
import { ArrowRight, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [recentTasks, setRecentTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [a, t] = await Promise.all([
          analyticsService.getAnalytics(),
          taskService.getTasks({ page: 1, page_size: 5 }),
        ])
        setAnalytics(a)
        setRecentTasks(t.items)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full py-32">
        <Spinner size="lg" />
      </div>
    )
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">Here's an overview of your productivity</p>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Tasks" value={analytics.total_tasks} />
            <StatCard label="Completed" value={analytics.completed_tasks} color="text-green-600" />
            <StatCard label="Pending" value={analytics.pending_tasks} color="text-blue-600" />
            <StatCard
              label="Completion Rate"
              value={`${analytics.completion_percentage}%`}
              color="text-indigo-600"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={18} className="text-blue-500" />
                <h2 className="font-semibold text-gray-800">Productivity Score</h2>
              </div>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-bold text-blue-600">{analytics.productivity_score}</span>
                <span className="text-gray-400 text-lg mb-1">/ 100</span>
              </div>
              <div className="mt-4 bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all"
                  style={{ width: `${analytics.productivity_score}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-gray-500">
                {Object.entries(analytics.productivity_score_breakdown)
                  .filter(([k]) => k !== 'formula')
                  .map(([k, v]) => (
                    <div key={k} className="flex justify-between bg-gray-50 rounded px-2 py-1">
                      <span className="capitalize">{k.replace(/_/g, ' ')}</span>
                      <span className="font-semibold text-gray-700">{v}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Quick Stats</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-gray-50">
                  <span className="text-gray-500">Most Productive Day</span>
                  <span className="font-semibold text-gray-800">{analytics.most_productive_day ?? '—'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-50">
                  <span className="text-gray-500">Avg Completion Time</span>
                  <span className="font-semibold text-gray-800">
                    {analytics.average_completion_time_hours != null
                      ? `${analytics.average_completion_time_hours}h`
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-50">
                  <span className="text-gray-500">Archived Tasks</span>
                  <span className="font-semibold text-gray-800">{analytics.archived_tasks}</span>
                </div>
                {analytics.priority_distribution.map((pd) => (
                  <div key={pd.priority} className="flex justify-between py-2 border-b border-gray-50">
                    <span className="text-gray-500">{pd.priority} Priority</span>
                    <Badge text={pd.priority} variant={pd.priority} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Recent Tasks</h2>
          <Link to="/tasks" className="flex items-center gap-1 text-sm text-blue-600 hover:underline">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {recentTasks.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No tasks yet. Create your first task!</p>
        ) : (
          <div className="space-y-2">
            {recentTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800">{task.title}</p>
                  <p className="text-xs text-gray-400">{format(new Date(task.created_at), 'MMM d, yyyy')}</p>
                </div>
                <div className="flex gap-2">
                  <Badge text={task.priority} variant={task.priority} />
                  <Badge text={task.status} variant={task.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
