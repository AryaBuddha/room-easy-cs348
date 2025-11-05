'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import ExpensesTab from '@/components/ExpensesTab'
import ChoresTab from '@/components/ChoresTab'
import ShoppingTab from '@/components/ShoppingTab'
import AnnouncementsTab from '@/components/AnnouncementsTab'
import SettingsTab from '@/components/SettingsTab'

type Tab = 'expenses' | 'chores' | 'shopping' | 'announcements' | 'settings'

interface Household {
  id: string
  name: string
  invite_code: string
}

interface User {
  id: string
  email?: string
}

interface DashboardClientProps {
  user: User
  household: Household
}

export default function DashboardClient({ user, household }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<Tab>('expenses')
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const tabs = [
    { id: 'expenses' as Tab, name: 'Expenses', icon: '💰' },
    { id: 'chores' as Tab, name: 'Chores', icon: '✓' },
    { id: 'shopping' as Tab, name: 'Shopping', icon: '🛒' },
    { id: 'announcements' as Tab, name: 'Board', icon: '📢' },
    { id: 'settings' as Tab, name: 'Settings', icon: '⚙️' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">RoomEasy</h1>
              <p className="text-sm text-gray-600">{household.name}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'expenses' && <ExpensesTab userId={user.id} householdId={household.id} />}
        {activeTab === 'chores' && <ChoresTab userId={user.id} householdId={household.id} />}
        {activeTab === 'shopping' && <ShoppingTab userId={user.id} householdId={household.id} />}
        {activeTab === 'announcements' && <AnnouncementsTab userId={user.id} householdId={household.id} />}
        {activeTab === 'settings' && <SettingsTab household={household} />}
      </main>
    </div>
  )
}
