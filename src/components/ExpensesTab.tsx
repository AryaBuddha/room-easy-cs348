'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface ExpensesTabProps {
  userId: string
  householdId: string
}

interface Expense {
  id: string
  amount: number
  description: string
  category: string | null
  date: string
  paid_by: string
  profiles: {
    full_name: string
  }
}

export default function ExpensesTab({ userId, householdId }: ExpensesTabProps) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const supabase = createClient()

  const fetchExpenses = async () => {
    const { data, error } = await supabase
      .from('expenses')
      .select(`
        *,
        profiles:paid_by(full_name)
      `)
      .eq('household_id', householdId)
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching expenses:', error)
      console.error('Error details:', JSON.stringify(error))
    }

    if (data) {
      console.log('Fetched expenses:', data)
      setExpenses(data)
    }
  }

  useEffect(() => {
    fetchExpenses()
    // Note: Real-time subscriptions removed as Supabase replication not available yet
    // Data refreshes on manual actions and page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [householdId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (editingId) {
      // Update existing expense
      const { error } = await supabase
        .from('expenses')
        .update({
          amount: parseFloat(amount),
          description,
          category: category || null,
          date,
        })
        .eq('id', editingId)

      if (error) {
        console.error('Error updating expense:', error)
      } else {
        setShowForm(false)
        setEditingId(null)
        setAmount('')
        setDescription('')
        setCategory('')
        setDate(new Date().toISOString().split('T')[0])
      }
    } else {
      // Insert new expense
      const { error } = await supabase.from('expenses').insert({
        household_id: householdId,
        paid_by: userId,
        amount: parseFloat(amount),
        description,
        category: category || null,
        date,
      })

      if (error) {
        console.error('Error adding expense:', error)
      } else {
        setShowForm(false)
        setAmount('')
        setDescription('')
        setCategory('')
        setDate(new Date().toISOString().split('T')[0])
      }
    }

    // Always refresh to show new data
    await fetchExpenses()
    setLoading(false)
  }

  const handleEdit = (expense: Expense) => {
    setEditingId(expense.id)
    setAmount(expense.amount.toString())
    setDescription(expense.description)
    setCategory(expense.category || '')
    setDate(expense.date)
    setShowForm(true)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setShowForm(false)
    setAmount('')
    setDescription('')
    setCategory('')
    setDate(new Date().toISOString().split('T')[0])
  }

  const handleDelete = async (id: string) => {
    await supabase.from('expenses').delete().eq('id', id)
    fetchExpenses()
  }

  // Get unique categories for filter
  const categories = Array.from(new Set(expenses.map(e => e.category).filter((c): c is string => !!c)))

  // Apply filters
  const filteredExpenses = expenses.filter(expense => {
    if (filterCategory !== 'all' && expense.category !== filterCategory) return false
    if (filterDateFrom && expense.date < filterDateFrom) return false
    if (filterDateTo && expense.date > filterDateTo) return false
    return true
  })

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Expenses</h2>
          <p className="text-sm text-gray-600">
            Total: ${totalExpenses.toFixed(2)} ({filteredExpenses.length} of {expenses.length} expenses)
          </p>
        </div>
        <button
          onClick={() => showForm ? handleCancelEdit() : setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          {showForm ? 'Cancel' : '+ Add Expense'}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Filters</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">From Date</label>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">To Date</label>
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900"
            />
          </div>
        </div>
        {(filterCategory !== 'all' || filterDateFrom || filterDateTo) && (
          <button
            onClick={() => {
              setFilterCategory('all')
              setFilterDateFrom('')
              setFilterDateTo('')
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
            {editingId ? 'Edit Expense' : 'Add New Expense'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                placeholder="What was this for?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
                placeholder="e.g., Groceries, Utilities, Rent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {loading ? (editingId ? 'Updating...' : 'Adding...') : (editingId ? 'Update Expense' : 'Add Expense')}
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {filteredExpenses.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            {expenses.length === 0 ? 'No expenses yet. Add your first expense above!' : 'No expenses match your filters.'}
          </div>
        ) : (
          filteredExpenses.map((expense) => (
            <div key={expense.id} className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-gray-900">{expense.description}</h3>
                <p className="text-sm text-gray-600">
                  Paid by {expense.profiles?.full_name || 'Unknown'} • {expense.date}
                  {expense.category && ` • ${expense.category}`}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xl font-bold text-gray-900">
                  ${expense.amount.toFixed(2)}
                </span>
                {expense.paid_by === userId && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(expense)}
                      className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
