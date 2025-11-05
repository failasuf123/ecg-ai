// src/types/organization.ts
export interface HospitalSummary {
    id_hospital: string
    name: string
    system_url: string
    address?: string
    kecamatan: string
    kabupaten: string
    province: string
    phone_number?: string
    created_at: string
    is_active: boolean
    user_role?: string
  }
  
  export interface HospitalUser {
    id_hospital_user: string
    user: string
    user_name: string
    user_email: string
    role: string
    joined_at: string
    is_active: boolean
  }
  
  export interface HospitalDetail {
    id_hospital: string
    name: string
    system_url: string
    address?: string
    kecamatan: string
    kabupaten: string
    province: string
    phone_number?: string
    created_at: string
    is_active: boolean
    hospital_users: HospitalUser[]
    total_users: number
  }
  
  export interface HospitalsResponse {
    success: boolean
    data: HospitalSummary[]
    total_hospitals: number
  }
  
  export interface HospitalDetailResponse {
    success: boolean
    data: HospitalDetail
    user_role: string
  }