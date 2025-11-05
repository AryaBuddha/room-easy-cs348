'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface ShoppingTabProps {
  userId: string
  householdId: string
}

interface ShoppingItem {
  id: string
  item: string
  quantity: string | null
  purchased: boolean
  added_by: string
  purchased_by: string | null
  profiles: {
    full_name: string
  }
}

export default function ShoppingTab({ userId, householdId }: ShoppingTabProps) {
  const [items, setItems] = useState<ShoppingItem[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [item, setItem] = useState('')
  const [quantity, setQuantity] = useState('')
  const [loading, setLoading] = useState(false)
  const [filterStatus, setFilterStatus] = useState<'all' | 'to-buy' | 'purchased'>('all')
  const supabase = createClient()

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('shopping_items')
      .select(`
        *,
        profiles:added_by(full_name)
      `)
      .eq('household_id', householdId)
      .order('purchased', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching shopping items:', error)
      console.error('Error details:', JSON.stringify(error))
    }

    if (data) {
      console.log('Fetched shopping items:', data)
      setItems(data)
    }
  }

  useEffect(() => {
    fetchItems()
    // Note: Real-time subscriptions removed as Supabase replication not available yet
    // Data refreshes on manual actions and page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [householdId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (editingId) {
      // Update existing item
      const { error } = await supabase
        .from('shopping_items')
        .update({
          item,
          quantity: quantity || null,
        })
        .eq('id', editingId)

      if (error) {
        console.error('Error updating shopping item:', error)
      } else {
        setShowForm(false)
        setEditingId(null)
        setItem('')
        setQuantity('')
      }
    } else {
      // Insert new item
      const { error } = await supabase.from('shopping_items').insert({
        household_id: householdId,
        item,
        quantity: quantity || null,
        added_by: userId,
      })

      if (error) {
        console.error('Error adding shopping item:', error)
      } else {
        setShowForm(false)
        setItem('')
        setQuantity('')
      }
    }

    // Always refresh to show new data
    await fetchItems()
    setLoading(false)
  }

  const handleEdit = (shoppingItem: ShoppingItem) => {
    setEditingId(shoppingItem.id)
    setItem(shoppingItem.item)
    setQuantity(shoppingItem.quantity || '')
    setShowForm(true)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setShowForm(false)
    setItem('')
    setQuantity('')
  }

  const togglePurchased = async (id: string, purchased: boolean) => {
    await supabase
      .from('shopping_items')
      .update({
        purchased: !purchased,
        purchased_by: !purchased ? userId : null,
      })
      .eq('id', id)

    fetchItems()
  }

  const handleDelete = async (id: string) => {
    await supabase.from('shopping_items').delete().eq('id', id)
    fetchItems()
  }

  const clearPurchased = async () => {
    const purchasedIds = items.filter(i => i.purchased).map(i => i.id)
    if (purchasedIds.length > 0) {
      await supabase.from('shopping_items').delete().in('id', purchasedIds)
      fetchItems()
    }
  }

  // Apply filters
  const filteredItems = items.filter(shoppingItem => {
    if (filterStatus === 'to-buy' && shoppingItem.purchased) return false
    if (filterStatus === 'purchased' && !shoppingItem.purchased) return false
    return true
  })

  const pendingItems = filteredItems.filter(i => !i.purchased)
  const purchasedItems = filteredItems.filter(i => i.purchased)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Shopping List</h2>
          <p className="text-sm text-gray-600">
            {pendingItems.length} to buy, {purchasedItems.length} purchased ({filteredItems.length} of {items.length} shown)
          </p>
        </div>
        <div className="flex gap-3">
          {purchasedItems.length > 0 && (
            <button
              onClick={clearPurchased}
              className="text-gray-600 hover:text-gray-700 text-sm font-medium"
            >
              Clear purchased
            </button>
          )}
          <button
            onClick={() => showForm ? handleCancelEdit() : setShowForm(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            {showForm ? 'Cancel' : '+ Add Item'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Filters</h3>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | 'to-buy' | 'purchased')}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900"
          >
            <option value="all">All Items</option>
            <option value="to-buy">To Buy Only</option>
            <option value="purchased">Purchased Only</option>
          </select>
        </div>
        {filterStatus !== 'all' && (
          <button
            onClick={() => setFilterStatus('all')}
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Clear Filters
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Item' : 'Add New Item'}
          </h3>
          <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            required
            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
            placeholder="Item name"
          />
          <input
            type="text"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-32 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
            placeholder="Quantity"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition whitespace-nowrap"
          >
            {loading ? (editingId ? 'Updating...' : 'Adding...') : (editingId ? 'Update' : '+ Add')}
          </button>
        </form>
        </div>
      )}

      <div className="space-y-6">
        {pendingItems.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">To Buy</h3>
            <div className="space-y-2">
              {pendingItems.map((shoppingItem) => (
                <div key={shoppingItem.id} className="bg-white p-4 rounded-lg shadow-md">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={shoppingItem.purchased}
                      onChange={() => togglePurchased(shoppingItem.id, shoppingItem.purchased)}
                      className="h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    />
                    <div className="flex-1">
                      <span className="font-medium text-gray-900">{shoppingItem.item}</span>
                      {shoppingItem.quantity && (
                        <span className="text-sm text-gray-600 ml-2">({shoppingItem.quantity})</span>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Added by {shoppingItem.profiles?.full_name || 'Unknown'}
                      </p>
                    </div>
                    {shoppingItem.added_by === userId && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(shoppingItem)}
                          className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(shoppingItem.id)}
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

        {purchasedItems.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Purchased</h3>
            <div className="space-y-2">
              {purchasedItems.map((shoppingItem) => (
                <div key={shoppingItem.id} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={shoppingItem.purchased}
                      onChange={() => togglePurchased(shoppingItem.id, shoppingItem.purchased)}
                      className="h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    />
                    <div className="flex-1">
                      <span className="font-medium text-gray-500 line-through">{shoppingItem.item}</span>
                      {shoppingItem.quantity && (
                        <span className="text-sm text-gray-400 ml-2 line-through">({shoppingItem.quantity})</span>
                      )}
                    </div>
                    {shoppingItem.added_by === userId && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(shoppingItem)}
                          className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(shoppingItem.id)}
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

        {items.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            No items yet. Add your first item above!
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            No items match your filters.
          </div>
        ) : null}
      </div>
    </div>
  )
}
