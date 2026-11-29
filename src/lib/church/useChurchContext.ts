'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient, hasSupabaseClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import type { Church, ChurchStaff } from './types'

interface ChurchContextState {
  church: Church | null
  staff: ChurchStaff | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export function useChurchContext(): ChurchContextState {
  const { user, loading: authLoading } = useAuth()
  const [church, setChurch] = useState<Church | null>(null)
  const [staff, setStaff] = useState<ChurchStaff | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (authLoading) return
    if (!user || !hasSupabaseClient()) {
      setChurch(null)
      setStaff(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { data: staffRows, error: staffErr } = await supabase
        .from('church_staff')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1)

      if (staffErr) {
        setError(staffErr.message)
        setLoading(false)
        return
      }

      const myStaff = (staffRows?.[0] as ChurchStaff | undefined) ?? null
      setStaff(myStaff)

      if (!myStaff) {
        setChurch(null)
        setLoading(false)
        return
      }

      const { data: churchRow, error: churchErr } = await supabase
        .from('churches')
        .select('*')
        .eq('id', myStaff.church_id)
        .single()

      if (churchErr) {
        setError(churchErr.message)
      } else {
        setChurch(churchRow as Church)
      }
    } catch (e: any) {
      setError(e?.message || '교회 정보를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [user, authLoading])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { church, staff, loading: authLoading || loading, error, refresh }
}
