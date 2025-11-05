export
interface TransactionDetail {
    id_ecg_transaction: string
    patient: {
      id_patient: string
      name: string
      no_medical_record: string
      hospital?: string
    }
    hospital?: {
      id_hospital: string
      name: string
      address?: string
    }
    hospital_name?: string
    hospital_address?: string
    nurse?: {
      id_user: string
      name: string
      email: string
    }
    nurse_name?: string
    nurse_email?: string
    doctor?: {
      id_user: string
      name: string
      email: string
    }
    doctor_name?: string
    doctor_email?: string
    is_hospital_request: boolean
    is_referred: boolean
    status: string
    status_display: string
    created_at: string
    notes_nurse_to_doctor?: string
    is_image_uploaded: boolean
    is_ai_result_exist: boolean
  }
  
 export interface AIResult {
    id_ai_result: string
    id_ecg_transaction: string
    // id_ai_model: string
    // ai_model_name: string
    // ai_model_version: string
    result_json: ResultJSON
    confidence: number
    result_narrative: string
  }

  export interface ResultJSON {
    confidence: number
    predicted_class: number
    url: string
  }
  
 export interface ECGFile {
    id_ecg_file: string
    file_type: string
    storage_path: string
    content_type: string
    file_size: string
    created_at: string
  }
  

 export interface Patient {
    id_patient: string
    name: string
    no_medical_record: string
    hospital?: string
  }
  
 export interface TransactionDetail {
    id_ecg_transaction: string
    patient: Patient
    hospital_name?: string
    hospital_address?: string
    nurse_name?: string
    nurse_email?: string
    doctor_name?: string
    doctor_email?: string
    is_hospital_request: boolean
    is_referred: boolean
    status: string
    status_display: string
    created_at: string
    notes_nurse_to_doctor?: string
    is_image_uploaded: boolean
    is_ai_result_exist: boolean
  }
  
 export interface SideInformationProps {
    transaction: TransactionDetail
  }