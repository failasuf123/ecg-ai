// src/hooks/usePendingInvitation.ts
import { useState, useEffect, useCallback } from 'react'
import { PendingInvitation, AcceptInvitationRequest, InvitationResponse } from '@/types/Invitation'

export const usePendingInvitation = () => {
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPendingInvitations = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/invitation/my-pending')
      const data: InvitationResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to fetch pending invitations')
      }

      if (data.success) {
        setPendingInvitations(data.data as PendingInvitation[])
      } else {
        throw new Error(data.error || 'Failed to fetch pending invitations')
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching pending invitations:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const acceptInvitation = async (acceptData: AcceptInvitationRequest) => {
    try {
      setError(null)
      
      const response = await fetch('/api/invitation/accept', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(acceptData),
      })

      const data: InvitationResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to accept invitation')
      }

      if (data.success) {
        // Remove the accepted invitation from local state
        setPendingInvitations(prev => 
          prev.filter(inv => inv.invitation_code !== acceptData.invitation_code)
        )
        return { success: true, data: data.data, message: data.message }
      } else {
        throw new Error(data.error || 'Failed to accept invitation')
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error accepting invitation:', err)
      return { success: false, error: errorMessage }
    }
  }

  useEffect(() => {
    fetchPendingInvitations()
  }, [fetchPendingInvitations])

  return {
    pendingInvitations,
    loading,
    error,
    refetch: fetchPendingInvitations,
    acceptInvitation
  }
}