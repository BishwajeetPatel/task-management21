import { useEffect, useState } from 'react'
import { analyticsService } from '../services/analyticsService'
import type { Analytics } from '../types'
import { Spinner, StatCard } from '../components/ui'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from 'recharts'

const PIE_COLORS: Record<string, string> = {
  Low: '#22c55e',
  Medium: '#f59e0b',
  High: '#ef4444',
}

type Period = 'day' | 'week' | 'month'

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<Period>('day')

  useEffect(() => {
    analyticsService.getAnalytics().then(setAnalytics).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="flex justify-center items-center py-32"><Spinner size="lg" /></div>
  }

  if (!analytics) return null

  const completionData =
    period === 'day'
      ? analytics.tasks_completed_per_day.slice(-14)
      : period === 'week'
      ? analytics.tasks_completed_per_week.slice(-12)
      : analytics.tasks_completed_per_month.slice(-12)

  const pieData = analytics.priority_distribution.map((d) => ({
    name: d.priority,
    value: d.count,
    fill: PIE_COLORS[d.priority] ?? '#6366f1',
  }))

  const statusData = [
    { name: 'Pending', value: analytics.pending_tasks, fill: '#3b82f6' },
    { name: 'Completed', value: analytics.completed_tasks, fill: '#22c55e' },
    { name: 'Archived', value: analytics.archived_tasks, fill: '#9ca3af' },
  ]

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Insights into your productivity and task progress</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={analytics.total_tasks} />
        <StatCard label="Completed" value={analytics.completed_tasks} color="text-green-600" />
        <StatCard label="Completion Rate" value={`${analytics.completion_percentage}%`} color="text-indigo-600" />
        <StatCard label="Productivity Score" value={`${analytics.productivity_score}/100`} color="text-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800">Tasks Completed Over Time</h2>
            <div className="flex gap-1">
              {(['day', 'week', 'month'] as Period[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 text-xs rounded-full font-medium transition-colors ${
                    period === p ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {completionData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No completion data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={completionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Completed" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Priority Distribution</h2>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No tasks yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Task Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Productivity Score Breakdown</h2>
          <div className="space-y-4">
            {Object.entries(analytics.productivity_score_breakdown)
              .filter(([k]) => k !== 'formula')
              .map(([key, val]) => {
                const numVal = typeof val === 'number' ? val : parseFloat(String(val))
                const maxMap: Record<string, number> = { completion_score: 40, speed_score: 25, on_time_score: 20, high_priority_score: 15 }
                const max = maxMap[key] ?? 100
                return (
                  <div key={key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
                      <span className="font-semibold text-gray-800">{numVal} / {max}</span>
                    </div>
                    <div className="bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                        style={{ width: `${(numVal / max) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
          </div>
          <div className="mt-5 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-700 font-medium mb-1">Score Formula</p>
            <p className="text-xs text-blue-600 leading-relaxed">
              {analytics.productivity_score_breakdown.formula as string}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-sm text-gray-500">Most Productive Day</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{analytics.most_productive_day ?? '—'}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">Avg Completion Time</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {analytics.average_completion_time_hours != null ? `${analytics.average_completion_time_hours}h` : '—'}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">Archived Tasks</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{analytics.archived_tasks}</p>
        </div>
      </div>
    </div>
  )
}
