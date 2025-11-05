'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface ChoresTabProps {
  userId: string
  householdId: string
}

interface Chore {
  id: string
  title: string
  description: string | null
  due_date: string | null
  completed: boolean
  assigned_to: string | null
  created_by: string
  profiles: {
    full_name: string
  } | null
}

interface HouseholdMember {
  id: string
  full_name: string
}

export default function ChoresTab({ userId, householdId }: ChoresTabProps) {
  const [chores, setChores] = useState<Chore[]>([])
  const [members, setMembers] = useState<HouseholdMember[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [loading, setLoading] = useState(false)
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all')
  const [filterAssignee, setFilterAssignee] = useState<string>('all')
  const supabase = createClient()

  const fetchChores = async () => {
    const { data, error } = await supabase
      .from('chores')
      .select(`
        *,
        profiles:assigned_to(full_name)
      `)
      .eq('household_id', householdId)
      .order('completed', { ascending: true })
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching chores:', error)
      console.error('Error details:', JSON.stringify(error))
    }

    if (data) {
      console.log('Fetched chores:', data)
      setChores(data)
    }
  }

  const fetchMembers = async () => {
    const { data } = await supabase
      .from('household_members')
      .select('user_id, profiles!inner(id, full_name)')
      .eq('household_id', householdId)

    if (data) {
      const members = data
        .map(m => {
          const profile = m.profiles as unknown as HouseholdMember | HouseholdMember[]
          return Array.isArray(profile) ? profile[0] : profile
        })
        .filter((m): m is HouseholdMember => m !== null && m !== undefined)
      setMembers(members)
    }
  }

  useEffect(() => {
    fetchChores()
    fetchMembers()
    // Note: Real-time subscriptions removed as Supabase replication not available yet
    // Data refreshes on manual actions and page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [householdId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (editingId) {
      // Update existing chore
      const { error } = await supabase
        .from('chores')
        .update({
          title,
          description: description || null,
          due_date: dueDate || null,
          assigned_to: assignedTo || null,
        })
        .eq('id', editingId)

      if (error) {
        console.error('Error updating chore:', error)
      } else {
        setShowForm(false)
        setEditingId(null)
        setTitle('')
        setDescription('')
        setDueDate('')
        setAssignedTo('')
      }
    } else {
      // Insert new chore
      const { error } = await supabase.from('chores').insert({
        household_id: householdId,
        title,
        description: description || null,
        due_date: dueDate || null,
        assigned_to: assignedTo || null,
        created_by: userId,
      })

      if (error) {
        console.error('Error adding chore:', error)
      } else {
        setShowForm(false)
        setTitle('')
        setDescription('')
        setDueDate('')
        setAssignedTo('')
      }
    }

    // Always refresh to show new data
    await fetchChores()
    setLoading(false)
  }

  const handleEdit = (chore: Chore) => {
    setEditingId(chore.id)
    setTitle(chore.title)
    setDescription(chore.description || '')
    setDueDate(chore.due_date || '')
    setAssignedTo(chore.assigned_to || '')
    setShowForm(true)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setShowForm(false)
    setTitle('')
    setDescription('')
    setDueDate('')
    setAssignedTo('')
  }

  const toggleComplete = async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from('chores')
      .update({
        completed: !completed,
        completed_at: !completed ? new Date().toISOString() : null,
      })
      .eq('id', id)

    if (error) {
      console.error('Error toggling chore:', error)
    }

    await fetchChores()
  }

  const handleDelete = async (id: string) => {
    await supabase.from('chores').delete().eq('id', id)
    fetchChores()
  }

  // Apply filters
  const filteredChores = chores.filter(chore => {
    if (filterStatus === 'pending' && chore.completed) return false
    if (filterStatus === 'completed' && !chore.completed) return false
    if (filterAssignee !== 'all' && chore.assigned_to !== filterAssignee) return false
    return true
  })

  const pendingChores = filteredChores.filter(c => !c.completed)
  const completedChores = filteredChores.filter(c => c.completed)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Chores</h2>
          <p className="text-sm text-gray-600">
            {pendingChores.length} pending, {completedChores.length} completed ({filteredChores.length} of {chores.length} shown)
          </p>
        </div>
        <button
          onClick={() => showForm ? handleCancelEdit() : setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          {showForm ? 'Cancel' : '+ Add Chore'}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Filters</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'pending' | 'completed')}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900"
            >
              <option value="all">All Chores</option>
              <option value="pending">Pending Only</option>
              <option value="completed">Completed Only</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
            <select
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900"
            >
              <option value="all">Everyone</option>
              {members.map(member => (
                <option key={member.id} value={member.id}>{member.full_name}</option>
              ))}
            </select>
          </div>
        </div>
        {(filterStatus !== 'all' || filterAssignee !== 'all') && (
          <button
            onClick={() => {
              setFilterStatus('all')
              setFilterAssignee('all')
            }}
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Clear Filters
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Chore' : 'Add New Chore'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                placeholder="Take out the trash"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                placeholder="Additional details..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign To
                </label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                >
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.full_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {loading ? (editingId ? 'Updating...' : 'Adding...') : (editingId ? 'Update Chore' : 'Add Chore')}
            </button>
          </form>
        </div>
      )}

      <div className="space-y-6">
        {pendingChores.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Pending</h3>
            <div className="space-y-3">
              {pendingChores.map((chore) => (
                <div key={chore.id} className="bg-white p-4 rounded-lg shadow-md">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={chore.completed}
                      onChange={() => toggleComplete(chore.id, chore.completed)}
                      className="mt-1 h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{chore.title}</h4>
                      {chore.description && (
                        <p className="text-sm text-gray-600 mt-1">{chore.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        {chore.profiles?.full_name ? `Assigned to ${chore.profiles.full_name}` : 'Unassigned'}
                        {chore.due_date && ` • Due ${chore.due_date}`}
                      </p>
                    </div>
                    {chore.created_by === userId && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(chore)}
                          className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(chore.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {completedChores.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Completed</h3>
            <div className="space-y-3">
              {completedChores.map((chore) => (
                <div key={chore.id} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={chore.completed}
                      onChange={() => toggleComplete(chore.id, chore.completed)}
                      className="mt-1 h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-500 line-through">{chore.title}</h4>
                      {chore.description && (
                        <p className="text-sm text-gray-400 mt-1 line-through">{chore.description}</p>
                      )}
                    </div>
                    {chore.created_by === userId && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(chore)}
                          className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(chore.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {chores.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            No chores yet. Add your first chore above!
          </div>
        ) : filteredChores.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            No chores match your filters.
          </div>
        ) : null}
      </div>
    </div>
  )
}
