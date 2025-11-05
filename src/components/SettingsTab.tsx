'use client'

import { useState } from 'react'

interface SettingsTabProps {
  household: {
    id: string
    name: string
    invite_code: string
  }
}

export default function SettingsTab({ household }: SettingsTabProps) {
  const [copied, setCopied] = useState(false)

  const copyInviteCode = () => {
    navigator.clipboard.writeText(household.invite_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Household Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Household Name
              </label>
              <p className="text-gray-900 font-medium">{household.name}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Invite Code
              </label>
              <div className="flex gap-3 items-center">
                <code className="bg-gray-100 px-4 py-2 rounded-lg font-mono text-lg font-bold text-gray-900">
                  {household.invite_code}
                </code>
                <button
                  onClick={copyInviteCode}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Share this code with your roommates so they can join your household
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">About RoomEasy</h3>
          <p className="text-gray-600 mb-4">
            RoomEasy helps you manage your household with ease. Track expenses, assign chores,
            create shopping lists, and keep everyone in the loop with announcements.
          </p>
          <div className="space-y-2 text-sm text-gray-600">
            <div>
              <span className="font-semibold">Features:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Track and split expenses</li>
              <li>Assign and manage chores</li>
              <li>Shared shopping lists</li>
              <li>Announcement board</li>
              <li>Real-time updates</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
