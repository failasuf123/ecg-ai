export interface HospitalInvitation {
  id_invitation: string
  hospital_name: string
  email: string
  role: 'dokter' | 'perawat' | 'admin_rs'
  invitation_code: string
  invited_by_name: string
  created_at: string
  expires_at: string
  is_used: boolean
  status: 'pending' | 'accepted' | 'expired'
}

export interface PendingInvitation {
  id_invitation: string
  hospital_name: string
  role: string
  invitation_code: string
  invited_by_name: string
  created_at: string
  expires_at: string
}

export interface CreateInvitationRequest {
  hospital_id: string
  email: string
  role: 'dokter' | 'perawat' | 'admin_rs'
}

export interface AcceptInvitationRequest {
  invitation_code: string
}

export interface InvitationResponse {
  success: boolean
  data?: HospitalInvitation | HospitalInvitation[] | PendingInvitation[]
  message?: string
  error?: string
  total?: number
  detail?: string
  total_pending?: number
}

// yang barusan dibuat
