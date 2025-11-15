// src/hooks/useInvitation.ts
import { useState, useEffect, useCallback } from 'react'
import { HospitalInvitation, PendingInvitation, CreateInvitationRequest, AcceptInvitationRequest, InvitationResponse } from '@/types/Invitation'

export const useInvitation = () => {
  const [invitations, setInvitations] = useState<HospitalInvitation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInvitations = async (hospitalId?: string) => {
    try {
      setLoading(true)
      setError(null)
      
      const url = hospitalId 
        ? `/api/invitation/list/${hospitalId}`
        : '/api/invitation/list'
      
      const response = await fetch(url)
      const data: InvitationResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to fetch invitations')
      }

      if (data.success) {
        setInvitations(data.data as HospitalInvitation[])
      } else {
        throw new Error(data.error || 'Failed to fetch invitations')
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching invitations:', err)
    } finally {
      setLoading(false)
    }
  }

  const createInvitation = async (invitationData: CreateInvitationRequest) => {
    try {
      setError(null)
      
      const response = await fetch('/api/invitation/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invitationData),
      })

      const data: InvitationResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to create invitation')
      }

      if (data.success) {
        // Refresh invitations list after creating new one
        await fetchInvitations(invitationData.hospital_id)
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

  return {
    invitations,
    loading,
    error,
    fetchInvitations,
    createInvitation,
    revokeInvitation
  }
}