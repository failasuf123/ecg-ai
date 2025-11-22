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

  
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
  }