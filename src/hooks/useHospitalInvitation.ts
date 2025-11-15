// src/hooks/useHospitalInvitation.ts
import { useState, useEffect, useCallback } from 'react'
import { HospitalInvitation, CreateInvitationRequest, InvitationResponse } from '@/types/Invitation'

export const useHospitalInvitation = (hospitalId: string | null) => {
  const [invitations, setInvitations] = useState<HospitalInvitation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHospitalInvitations = useCallback(async () => {
    if (!hospitalId) {
      setInvitations([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/invitation/list/${hospitalId}`)
      const data: InvitationResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to fetch hospital invitations')
      }

      if (data.success) {
        setInvitations(data.data as HospitalInvitation[])
      } else {
        throw new Error(data.error || 'Failed to fetch hospital invitations')
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching hospital invitations:', err)
    } finally {
      setLoading(false)
    }
  }, [hospitalId])

  const createInvitation = async (invitationData: Omit<CreateInvitationRequest, 'hospital_id'>) => {
    if (!hospitalId) {
      return { success: false, error: 'Hospital ID is required' }
    }

    try {
      setError(null)
      
      const fullInvitationData: CreateInvitationRequest = {
        ...invitationData,
        hospital_id: hospitalId
      }
      
      const response = await fetch('/api/invitation/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fullInvitationData),
      })

      const data: InvitationResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to create invitation')
      }

      if (data.success) {
        // Refresh invitations list after creating new one
        await fetchHospitalInvitations()
        return { success: true, data: data.data, message: data.message }
      } else {
        throw new Error(data.error || 'Failed to create invitation')
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error creating invitation:', err)
      return { success: false, error: errorMessage }
    }
  }

  const revokeInvitation = async (invitationId: string) => {
    try {
      setError(null)
      
      const response = await fetch(`/api/invitation/revoke/${invitationId}`, {
        method: 'DELETE',
      })

      const data: InvitationResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to revoke invitation')
      }

      if (data.success) {
        // Remove the revoked invitation from local state
        setInvitations(prev => prev.filter(inv => inv.id_invitation !== invitationId))
        return { success: true, message: data.message }
      } else {
        throw new Error(data.error || 'Failed to revoke invitation')
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error revoking invitation:', err)
      return { success: false, error: errorMessage }
    }
  }

  useEffect(() => {
    fetchHospitalInvitations()
  }, [fetchHospitalInvitations])

  return {
    invitations,
    loading,
    error,
    refetch: fetchHospitalInvitations,
    createInvitation,
    revokeInvitation
  }
}