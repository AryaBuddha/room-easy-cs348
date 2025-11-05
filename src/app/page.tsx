import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="flex justify-between items-center mb-20">
          <h1 className="text-3xl font-bold text-indigo-600">RoomEasy</h1>
          <div className="flex gap-4">
            <Link
              href="/auth/login"
              className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition"
            >
              Sign in
            </Link>
            <Link
              href="/auth/signup"
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Get Started
            </Link>
          </div>
        </nav>

        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Roommate management made easy
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Track expenses, manage chores, share shopping lists, and stay connected with your household
          </p>
          <Link
            href="/auth/signup"
            className="inline-block px-8 py-4 bg-indigo-600 text-white text-lg rounded-lg font-semibold hover:bg-indigo-700 transition shadow-lg"
          >
            Start for Free
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Split Expenses</h3>
            <p className="text-gray-600">
              Track who paid for what and settle up easily with automatic bill splitting
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-4">✓</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Manage Chores</h3>
            <p className="text-gray-600">
              Assign tasks, set due dates, and keep your household organized
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-4">🛒</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Shopping Lists</h3>
            <p className="text-gray-600">
              Create shared shopping lists and never forget what you need at the store
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-4">📢</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Announcements</h3>
            <p className="text-gray-600">
              Keep everyone in the loop with a shared announcement board
            </p>
          </div>
        </div>

        <div className="mt-20 text-center">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to simplify your household?
          </h3>
          <p className="text-lg text-gray-600 mb-8">
            Join RoomEasy today and make living with roommates a breeze
          </p>
          <Link
            href="/auth/signup"
            className="inline-block px-8 py-4 bg-indigo-600 text-white text-lg rounded-lg font-semibold hover:bg-indigo-700 transition shadow-lg"
          >
            Create Your Household
          </Link>
        </div>
      </div>
    </div>
  )
}
