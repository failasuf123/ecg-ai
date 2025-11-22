'use client'

import { useRef, useCallback, useState } from 'react'
import Image from 'next/image'
import Webcam from 'react-webcam'
import { FaSpinner, FaRedo, FaCloudUploadAlt } from 'react-icons/fa'

type StartUploadType = (files: File[]) => Promise<{ url: string }[] | undefined>

interface CameraUploadProps {
  transactionId: string
  onUploadSuccess: (fileUrl: string, transactionId: string) => void
  onUploadError: (error: Error) => void
  onCancel: () => void
  startUpload: StartUploadType
}

export default function CameraUpload({
  transactionId,
  onUploadError,
  onCancel,
  startUpload,
}: CameraUploadProps) {
  const webcamRef = useRef<Webcam>(null)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  // Fungsi capture photo
  const capturePhoto = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot()
      setCapturedImage(imageSrc)
    }
  }, [webcamRef])

  // Fungsi retake photo
  const retakePhoto = () => {
    setCapturedImage(null)
  }

  // Fungsi upload captured image
  const uploadCapturedImage = async () => {
    if (!capturedImage) return

    setIsUploading(true)
    try {
      // Convert data URL ke Blob
      const response = await fetch(capturedImage)
      const blob = await response.blob()
      const file = new File([blob], `ecg-photo-${Date.now()}.jpg`, {
        type: 'image/jpeg',
      })

      await startUpload([file])
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unknown error occurred during upload'

      onUploadError(new Error(errorMessage))
    } finally {
      setIsUploading(false)
    }
  }
  // Jika ada captured image, tampilkan preview
  if (capturedImage) {
    return (
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-6 shadow-lg border">
          <h4 className="font-semibold text-gray-900 mb-4 text-center text-lg">
            Preview Foto ECG
          </h4>
          <div className="relative bg-gray-100 rounded-lg p-4 flex justify-center">
            <div className="relative w-full h-80 sm:h-[500px]">
              <Image
                src={capturedImage}
                alt="Captured ECG"
                fill
                className="object-contain rounded-lg border-2 border-gray-300 shadow-md"
                unoptimized
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6 justify-center flex-wrap">
            <button
              onClick={retakePhoto}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
            >
              <FaRedo className="w-4 h-4" />
              Ambil Ulang
            </button>

            <button
              onClick={uploadCapturedImage}
              disabled={isUploading}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isUploading ? (
                <>
                  <FaSpinner className="w-4 h-4 animate-spin" />
                  Mengupload...
                </>
              ) : (
                <>
                  <FaCloudUploadAlt className="w-4 h-4" />
                  Simpan Foto
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Tampilkan kamera
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border">
      <div className="space-y-6">
        {/* WEBCAM COMPONENT */}
        <div className="relative bg-black rounded-xl overflow-hidden border-4 border-green-500 shadow-2xl">
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            videoConstraints={{
              facingMode: 'environment',
              width: { ideal: 1280 },
              height: { ideal: 720 },
            }}
            className="w-full h-64 sm:h-96 object-cover"
          />

          {/* Camera Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4 items-center bg-black bg-opacity-70 rounded-full px-6 py-3 backdrop-blur-sm">
            <button
              onClick={onCancel}
              className="px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors font-medium text-sm flex items-center gap-2 shadow-lg"
            >
              <FaRedo className="w-4 h-4" />
              Stop
            </button>

            <button
              onClick={capturePhoto}
              className="w-16 h-16 bg-white rounded-full border-4 border-gray-100 hover:border-gray-300 transition-all duration-200 flex items-center justify-center shadow-2xl hover:shadow-3xl transform hover:scale-110"
              title="Ambil Foto"
            >
              <div className="w-12 h-12 bg-red-500 rounded-full hover:bg-red-600 transition-colors shadow-inner"></div>
            </button>
          </div>

          <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            Kamera Aktif
          </div>
        </div>

        <div className="text-center bg-blue-50 rounded-lg p-4 border border-blue-200">
          <p className="text-sm text-blue-800 font-medium">
            Arahkan kamera ke hasil ECG, pastikan jelas dan terang
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Tekan tombol bulat merah untuk mengambil foto
          </p>
        </div>
      </div>
    </div>
  )
}
