// src/hooks/useTransaction.ts
import { useState, useCallback } from 'react'

interface Hospital {
  id: string
  name: string
  role: string
  address?: string
}
interface Patient {
  id_patient: string;
  name: string;
  no_medical_record: string;
}

interface Doctor {
  id: string
  name: string
  email: string
  specialization?: string
}

interface CreateTransactionData {
  patient_name: string
  medical_record_number: string
  hospital_id?: string | null
  doctor_id?: string | null
}

interface TransactionResponseData {
  id_ecg_transaction: string;
  patient: Patient;
  hospital?: string; // ID hospital
  hospital_name?: string;
  nurse?: string; // ID nurse
  nurse_name?: string;
  doctor?: string; // ID doctor
  doctor_name?: string;
  is_hospital_request: boolean;
  is_referred: boolean;
  status: string;
  created_at: string;
  notes_nurse_to_doctor?: string;
}

interface TransactionResponse {
  success: boolean
  data?: TransactionResponseData
  detail?: string
  message?: string
}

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

interface ECGFile {
  id_ecg_file: string
  file_type: string
  storage_path: string
  content_type: string
  file_size: string
  created_at: string
}

interface AIResult {
  id_ai_result: string
  id_ecg_transaction: string
  // id_ai_model: string
  // ai_model_name: string
  // ai_model_version: string
  result_json: ResultJSON
  confidence: number
  result_narrative: string
}

interface ResultJSON {
  confidence: number
  predicted_class: number
  url: string
}

interface TransactionDetailResponse {
  success: boolean
  data?: {
    transaction: TransactionDetail
    ecg_files: ECGFile[]
    ai_results: AIResult[]
  }
  detail?: string
}

interface ECGFileUploadRequest {
  transaction_id: string
  file_type: string
  storage_path: string
  content_type: string
  file_size: string
}

interface DjangoFieldErrors {
  [field: string]: string[] | DjangoFieldErrors;
}

interface DjangoSerializerErrors {
  [field: string]: string[] | string | DjangoFieldErrors;
}


interface ECGFileUploadResponse {
  success: boolean
  message?: string
  data?: {
    id_ecg_file: string
    file_type: string
    storage_path: string
    content_type: string
    file_size: string
    created_at: string
  }
  detail?: string
  errors?: DjangoSerializerErrors | null 
}
interface AIPredictionRequest {
  file_url: string
  transaction_id: string
}

interface Prediction {
  confidence: number;
  predicted_class: number;
  url: string;
}

interface AIResultData {
  id_ai_result: string;
  id_ecg_transaction: string;
  result_json: Prediction;
  result_url: string;
  confidence: number;
  result_narrative: string;
}

interface AIPredictionResponse {
  success: boolean
  message?: string
  data?: AIResultData
  detail?: string
}

export const useTransaction = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Create ECG Transaction
  const createTransaction = useCallback(
    async (
      transactionData: CreateTransactionData,
    ): Promise<TransactionResponse> => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/transaction/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(transactionData),
        })

        const data = await response.json()

        if (!response.ok) {
          const errorMessage =
            data.detail || data.message || 'Failed to create transaction'
          throw new Error(errorMessage)
        }

        return data
      } catch {
        setError('Error creating transacion')
        throw 'Error creating transacion'
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  // Get User Hospitals
  const getUserHospitals = useCallback(async (): Promise<{
    success: boolean
    data?: Hospital[]
    detail?: string
  }> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/transaction/hospitals')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch hospitals')
      }

      return data
    } catch {
      setError('Error get users hospital')
      throw 'Error get users hospital'
    } finally {
      setLoading(false)
    }
  }, [])

  // Get Hospital Doctors
  const getHospitalDoctors = useCallback(
    async (
      hospitalId: string,
    ): Promise<{ success: boolean; data?: Doctor[]; detail?: string }> => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(
          `/api/transaction/doctor-list/${hospitalId}`,
        )
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Failed to fetch doctors')
        }

        return data
      } catch {
        setError('Error hospital doctor')
        throw 'Error hospital doctor'
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  return {
    loading,
    error,
    createTransaction,
    getUserHospitals,
    getHospitalDoctors,
  }
}

export const useTransactionDetail = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getTransactionDetail = useCallback(
    async (transactionId: string): Promise<TransactionDetailResponse> => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/transaction/${transactionId}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Failed to fetch transaction detail')
        }

        return data
      } catch {
        setError('Error get detail transaction')
        throw 'Error get detail transaction'
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  return {
    loading,
    error,
    getTransactionDetail,
  }
}

export const useECGUpload = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const uploadECGFile = useCallback(
    async (
      uploadData: ECGFileUploadRequest,
    ): Promise<ECGFileUploadResponse> => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/transaction/upload-file', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(uploadData),
        })

        const data = await response.json()

        if (!response.ok) {
          const errorMessage =
            data.detail || data.message || 'Failed to upload file'
          throw new Error(errorMessage)
        }

        return data
      } catch {
        setError('Upload file error')
        throw 'Upload file error'
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  const processAIPrediction = useCallback(
    async (
      predictionData: AIPredictionRequest,
    ): Promise<AIPredictionResponse> => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/transaction/ai-predict', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(predictionData),
        })

        const data = await response.json()

        if (!response.ok) {
          const errorMessage =
            data.detail || data.message || 'Failed to process AI prediction'
          throw new Error(errorMessage)
        }

        return data
      } catch {
        setError('Process AI Prediction Error')
        throw 'Process AI Prediction Error'
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  return {
    loading,
    error,
    uploadECGFile,
    processAIPrediction,
  }
}
