// types/AdminManage.ts
export interface Hospital {
  id_hospital: string;
  name: string;
  system_url: string;
  address: string;
  kecamatan: string;
  kabupaten: string;
  province: string;
  phone_number: string;
  created_at: string;
  is_active: boolean;
  registration_docs_url: string;
  type_organization: string;
  total_users?: number;
}

export interface AdminApp {
  id: string;
  user_email: string;
  user_name: string;
  user_picture?: string;
  joined_at: string;
  is_active: boolean;
  user_id?: string;
}

export interface CreateHospitalRequest {
  name: string;
  system_url?: string;
  address: string;
  kecamatan: string;
  kabupaten: string;
  province: string;
  phone_number: string;
  registration_docs_url: string;
  type_organization: string;
}

export interface CreateAdminAppRequest {
  email: string;
}

export interface UpdateAdminAppRequest {
  is_active?: boolean;
}

// 🆕 PERBAIKAN: Generic ApiResponse tanpa any
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 🆕 Type-specific responses untuk kasus umum
export type HospitalsResponse = ApiResponse<Hospital[]>;
export type HospitalResponse = ApiResponse<Hospital>;
export type AdminAppsResponse = ApiResponse<AdminApp[]>;
export type AdminAppResponse = ApiResponse<AdminApp>;
export type MessageResponse = ApiResponse<{ message: string }>;