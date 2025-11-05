'use client'

import { useState } from 'react'
import { UploadDropzone } from '@/utils/uploadthing'
import { FaCloudUploadAlt, FaCheckCircle, FaSpinner } from 'react-icons/fa'

interface DocsUploadProps {
  transactionId: string
  onUploadComplete: () => void
}

export default function DocsUpload({ transactionId, onUploadComplete }: DocsUploadProps) {
  const [isUploading, setIsUploading] = useState(false)

  const handleUploadComplete = async (res: any[]) => {
    if (res && res.length > 0) {
      const uploadedFile = res[0]
      setIsUploading(true)
      
      try {
        const uploadResponse = await fetch('/api/transaction/upload-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transaction_id: transactionId,
            file_type: 'ECG_IMAGE',
            storage_path: uploadedFile.url,
            content_type: uploadedFile.type,
            file_size: `${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB`,
          }),
        })

        const uploadResult = await uploadResponse.json()
        if (uploadResult.success) {
          onUploadComplete()
        } else {
          alert(`Gagal: ${uploadResult.message}`)
        }
      } catch (error: any) {
        alert(`Error: ${error.message}`)
      } finally {
        setIsUploading(false)
      }
    }
  }

  const handleUploadError = (error: Error) => {
    alert(`Upload Error: ${error.message}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-3 p-3 bg-blue-50 rounded-2xl mb-4">
          <div className="p-2 bg-white rounded-xl shadow-sm">
            <FaCloudUploadAlt className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Upload Gambar ECG</h3>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Upload gambar ECG dari file yang sudah ada di perangkat Anda.
        </p>
      </div>

      {/* Upload Dropzone */}
      <div className="relative">
        {isUploading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10">
            <div className="text-center">
              <FaSpinner className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
              <p className="text-gray-600">Mengupload file...</p>
            </div>
          </div>
        )}
        
        <UploadDropzone
          className="border-3 border-dashed border-blue-200 bg-blue-50/50 rounded-2xl p-8 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 ut-label:text-lg ut-label:font-semibold ut-label:text-gray-900 ut-button:bg-blue-600 ut-button:ut-readying:bg-blue-400 ut-button:ut-uploading:bg-blue-400 ut-button:hover:bg-blue-700"
          endpoint="imageUploader"
          onClientUploadComplete={handleUploadComplete}
          onUploadError={handleUploadError}
          config={{ mode: 'auto' }}
        />
      </div>

      {/* Help Text */}
      <div className="p-4 bg-gray-50 rounded-xl">
        <p className="text-xs text-gray-600 text-center">
          📷 Supported formats: JPG, PNG, PDF • 📏 Max file size: 4MB • ⚡ Upload cepat dan aman
        </p>
      </div>
    </div>
  )
}