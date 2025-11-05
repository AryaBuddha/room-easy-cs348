'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface AnnouncementsTabProps {
  userId: string
  householdId: string
}

interface Announcement {
  id: string
  title: string
  message: string
  created_by: string
  created_at: string
  profiles: {
    full_name: string
  }
}

export default function AnnouncementsTab({ userId, householdId }: AnnouncementsTabProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const fetchAnnouncements = async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select(`
        *,
        profiles:created_by(full_name)
      `)
      .eq('household_id', householdId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching announcements:', error)
      console.error('Error details:', JSON.stringify(error))
    }

    if (data) {
      console.log('Fetched announcements:', data)
      setAnnouncements(data)
    }
  }

  useEffect(() => {
    fetchAnnouncements()
    // Note: Real-time subscriptions removed as Supabase replication not available yet
    // Data refreshes on manual actions and page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [householdId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (editingId) {
      // Update existing announcement
      const { error } = await supabase
        .from('announcements')
        .update({
          title,
          message,
        })
        .eq('id', editingId)

      if (error) {
        console.error('Error updating announcement:', error)
      } else {
        setShowForm(false)
        setEditingId(null)
        setTitle('')
        setMessage('')
      }
    } else {
      // Insert new announcement
      const { error } = await supabase.from('announcements').insert({
        household_id: householdId,
        title,
        message,
        created_by: userId,
      })

      if (error) {
        console.error('Error adding announcement:', error)
      } else {
        setShowForm(false)
        setTitle('')
        setMessage('')
      }
    }

    // Always refresh to show new data
    await fetchAnnouncements()
    setLoading(false)
  }

  const handleEdit = (announcement: Announcement) => {
    setEditingId(announcement.id)
    setTitle(announcement.title)
    setMessage(announcement.message)
    setShowForm(true)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setShowForm(false)
    setTitle('')
    setMessage('')
  }

  const handleDelete = async (id: string) => {
    await supabase.from('announcements').delete().eq('id', id)
    fetchAnnouncements()
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Announcement Board</h2>
          <p className="text-sm text-gray-600">
            {announcements.length} announcement{announcements.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => showForm ? handleCancelEdit() : setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          {showForm ? 'Cancel' : '+ New Post'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Announcement' : 'New Announcement'}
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
                placeholder="What's this about?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                placeholder="Share something with your household..."
                rows={4}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {loading ? (editingId ? 'Updating...' : 'Posting...') : (editingId ? 'Update Announcement' : 'Post Announcement')}
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            No announcements yet. Create your first post above!
          </div>
        ) : (
          announcements.map((announcement) => (
            <div key={announcement.id} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{announcement.title}</h3>
                  <p className="text-sm text-gray-600">
                    Posted by {announcement.profiles?.full_name || 'Unknown'} • {formatDate(announcement.created_at)}
                  </p>
                </div>
                {announcement.created_by === userId && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(announcement)}
                      className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(announcement.id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
              <p className="text-gray-700 whitespace-pre-wrap mt-3">{announcement.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
