import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './dashboard-client'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: membership } = await supabase
    .from('household_members')
    .select('household_id, households!inner(id, name, invite_code)')
    .eq('user_id', user.id)
    .single()

  if (!membership || !membership.households) {
    redirect('/onboarding')
  }

  const householdsArray = membership.households as unknown as { id: string; name: string; invite_code: string }[]
  const household = Array.isArray(householdsArray) ? householdsArray[0] : householdsArray

  return <DashboardClient user={user} household={household} />
}
