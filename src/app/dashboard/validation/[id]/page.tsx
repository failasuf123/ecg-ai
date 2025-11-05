'use client';

import {JSX, useEffect, useState} from 'react';
import { useParams, useRouter } from 'next/navigation';

// ============================================================================
// TYPE DEFINITIONS - Our internal primitives
// ============================================================================

interface Transaction {
    id_ecg_transaction: string;
    created_at: string;
    id_patient: string;
    is_validated: boolean;
    is_referred: boolean;
    notes_nurse_to_doctor?: string;
    patient_name?: string;
}

interface AIResult {
    id_ai_result: string;
    id_ecg_transaction_id: string;
    predicted_class: string;
    confidence: number;
    created_at: string;
}

interface ECGFile {
    id_ecg_file: string;
    ecg_transaction_id: string;
    file_url: string;
    file_name: string;
    created_at: string;
}

interface Validation {
    id_ecg_validation: string;
    id_ecg_transaction: string;
    diagnosis: string;
    is_validated: boolean;
    created_at: string;
}

interface Attachment {
    id_attachment: string;
    id_ecg_validation: string;
    file_url: string;
    file_name: string;
    file_type: string;
    file_size: number;
    created_at: string;
}

interface ValidationDetailsResponse {
    id_ecg_validation: string;
    transaction: Transaction | null;
    ai_results: AIResult[];
    ecg_files: ECGFile[];
    validation: Validation;
    attachments: Attachment[];
}

// ============================================================================
// API SERVICE - BLACK BOX WRAPPER
// ============================================================================

/**
 * ValidationAPIService - Encapsulates all API communication
 */
class ValidationAPIService {
    private baseURL: string;

    constructor(baseURL: string = 'http://localhost:8001') {
        this.baseURL = baseURL;
    }

    /**
     * Fetch Transaction details
     */
    async getTransactionDetails(transactionID: string): Promise<ValidationDetailsResponse> {
        const response = await fetch(
            `${this.baseURL}/ecg-transaction/${transactionID}`,
            { method: 'GET' }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch validation details: ${response.status}`);
        }

        return response.json();
    }

    /**
     * Fetch complete validation details
     */
    async getValidationDetails(transactionID: string): Promise<ValidationDetailsResponse> {
        const response = await fetch(
            `${this.baseURL}/ecg-validation/${transactionID}`,
            { method: 'GET' }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch validation details: ${response.status}`);
        }

        return response.json();
    }

    /**
     * Create new validation with diagnosis
     */
    async createValidation(
        transactionId: string,
        diagnosis: string,
        isValidated: boolean
    ): Promise<{ message: string; data: Validation }> {
        const response = await fetch(
            `${this.baseURL}/ecg-validation/create`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_ecg_transaction: transactionId,
                    diagnosis,
                    is_validated: isValidated,
                }),
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || 'Failed to create validation');
        }

        return response.json();
    }

    /**
     * Upload attachment for a validation
     */
    async uploadAttachment(
        validationId: string,
        file: File
    ): Promise<{ success: boolean; fileName: string }> {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(
                `${this.baseURL}/ecg-validation/attachment/create?id_ecg_validation=${validationId}`,
                {
                    method: 'POST',
                    body: formData,
                }
            );

            if (!response.ok) {
                console.error(`Failed to upload ${file.name}`);
                return { success: false, fileName: file.name };
            }

            return { success: true, fileName: file.name };
        } catch (err) {
            console.error(`Error uploading ${file.name}:`, err);
            return { success: false, fileName: file.name };
        }
    }

    /**
     * Delete validation record
     */
    async deleteValidation(validationId: string): Promise<void> {
        const response = await fetch(
            `${this.baseURL}/ecg-validation/${validationId}`,
            { method: 'DELETE' }
        );

        if (!response.ok) {
            throw new Error('Failed to delete validation');
        }
    }

    /**
     * Delete attachment
     */
    async deleteAttachment(attachmentId: string): Promise<void> {
        const response = await fetch(
            `${this.baseURL}/ecg-validation/attachment/${attachmentId}`,
            { method: 'DELETE' }
        );

        if (!response.ok) {
            throw new Error('Failed to delete attachment');
        }
    }

    /**
     * Get all transactions (for the list view)
     */
    async getAllTransactions(): Promise<{ count: number; data: Transaction[] }> {
        const response = await fetch(
            `${this.baseURL}/ecg-transaction/all`,
            { method: 'GET' }
        );

        if (!response.ok) {
            throw new Error('Failed to fetch transactions');
        }

        return response.json();
    }
}

// ============================================================================
// UTILITY FUNCTIONS - Pure, reusable helpers
// ============================================================================

const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const getFileIcon = (fileType: string): JSX.Element => {
    const lowerType = fileType.toLowerCase();

    if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(lowerType)) {
        return (
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
        );
    }

    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(lowerType)) {
        return (
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        );
    }

    if (lowerType === 'pdf') {
        return (
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
        );
    }

    return (
        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    );
};

const renderAttachmentPreview = (attachment: Attachment): JSX.Element | null => {
    const lowerType = attachment.file_type.toLowerCase();

    if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(lowerType)) {
        return (
            <video
                src={attachment.file_url}
                controls
                className="w-full rounded-md"
                style={{ maxHeight: '300px' }}
            >
                Your browser does not support the video tag.
            </video>
        );
    }

    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(lowerType)) {
        return (
            <img
                src={attachment.file_url}
                alt={attachment.file_name}
                className="w-full rounded-md object-contain"
                style={{ maxHeight: '400px' }}
            />
        );
    }

    if (lowerType === 'pdf') {
        return (
            <iframe
                src={attachment.file_url}
                className="w-full rounded-md"
                style={{ height: '500px' }}
                title={attachment.file_name}
            />
        );
    }

    return null;
};

// ============================================================================
// MAIN COMPONENT - The UI Layer
// ============================================================================

export default function ValidationDetailPage() {
    const params = useParams();
    const router = useRouter();
    const transactionId = params.id as string;

    // API service instance
    const [apiService] = useState(() => new ValidationAPIService());

    // State management
    const [data, setData] = useState<ValidationDetailsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [diagnosis, setDiagnosis] = useState('');
    const [isValidated, setIsValidated] = useState(false);
    const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
    const [submitting, setSubmitting] = useState(false);

    // Derived state for easier access
    const transaction = data?.transaction;
    const validation = data?.validation;
    const aiResults = data?.ai_results || [];
    const ecgFiles = data?.ecg_files || [];
    const attachments = data?.attachments || [];

    // ========================================================================
    // DATA FETCHING - Uses our black box API service
    // ========================================================================

    const fetchValidationDetails = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await apiService.getValidationDetails(transactionId);
            setData(response);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const fetchTransactionDetails = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await apiService.getTransactionDetails(transactionId);
            setData(response);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactionDetails();
        fetchValidationDetails();
    }, [transactionId]);

    // ========================================================================
    // EVENT HANDLERS - Business logic layer
    // ========================================================================

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setAttachmentFiles(Array.from(e.target.files));
        }
    };

    const handleCreateValidation = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            if (!transaction) {
                throw new Error('Transaction data not available');
            }

            // Step 1: Create validation record
            const validationResult = await apiService.createValidation(
                transaction.id_ecg_transaction,
                diagnosis,
                isValidated
            );
            const newValidationId = validationResult.data.id_ecg_validation;

            // Step 2: Upload all attachments
            if (attachmentFiles.length > 0) {
                const uploadResults = await Promise.all(
                    attachmentFiles.map((file) =>
                        apiService.uploadAttachment(newValidationId, file)
                    )
                );

                const failedUploads = uploadResults.filter((r) => !r.success);

                if (failedUploads.length > 0) {
                    alert(
                        `Validation created, but ${failedUploads.length} file(s) failed to upload: ${failedUploads
                            .map((f) => f.fileName)
                            .join(', ')}`
                    );
                }
            }

            // Step 3: Refresh data and reset form
            await fetchValidationDetails();
            setShowCreateForm(false);
            setDiagnosis('');
            setIsValidated(false);
            setAttachmentFiles([]);

            alert('Validation created successfully!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to create validation');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteValidation = async () => {
        if (!validation) return;

        if (
            !confirm(
                'Are you sure you want to delete this validation? All attachments will also be deleted.'
            )
        ) {
            return;
        }

        try {
            await apiService.deleteValidation(validation.id_ecg_validation);
            await fetchValidationDetails();
            alert('Validation deleted successfully!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete validation');
        }
    };

    const handleDeleteAttachment = async (attachmentId: string, fileName: string) => {
        if (!confirm(`Are you sure you want to delete "${fileName}"?`)) {
            return;
        }

        try {
            await apiService.deleteAttachment(attachmentId);
            await fetchValidationDetails();
            alert('Attachment deleted successfully!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete attachment');
        }
    };

    // ========================================================================
    // RENDER - UI Components
    // ========================================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <svg
                        className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        ></circle>
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                    </svg>
                    <p className="text-gray-600">Loading validation details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
                    <div className="text-center">
                        <svg
                            className="w-16 h-16 text-red-500 mx-auto mb-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
                        <p className="text-gray-600 mb-6">{error}</p>
                        <button
                            onClick={fetchValidationDetails}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header with back button */}
                <div className="mb-6">
                    <button
                        onClick={() => router.push('/dashboard/validation')}
                        className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
                    >
                        <svg
                            className="w-5 h-5 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            />
                        </svg>
                        Back to Validation Dashboard
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Validation Details</h1>
                    <p className="mt-2 text-sm text-gray-600">
                        View and manage validation for transaction {transaction?.id_ecg_transaction}
                    </p>
                </div>

                {/* Transaction Info */}
                {transaction && (
                    <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Transaction Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-500">
                                    Transaction ID
                                </label>
                                <p className="text-sm text-gray-900">
                                    {transaction.id_ecg_transaction}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">
                                    Patient Name
                                </label>
                                <p className="text-sm text-gray-900">
                                    {transaction.patient_name || 'Unknown'}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">
                                    Created At
                                </label>
                                <p className="text-sm text-gray-900">
                                    {formatDate(transaction.created_at)}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">Validated</label>
                                <p className="text-sm text-gray-900">
                                    {transaction.is_validated ? 'Yes' : 'No'}
                                </p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">Referred</label>
                                <p className="text-sm text-gray-900">
                                    {transaction.is_referred ? 'Yes' : 'No'}
                                </p>
                            </div>
                            {transaction.notes_nurse_to_doctor && (
                                <div className="md:col-span-2">
                                    <label className="text-sm font-medium text-gray-500">
                                        Notes (Nurse to Doctor)
                                    </label>
                                    <p className="text-sm text-gray-900 mt-1">
                                        {transaction.notes_nurse_to_doctor}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* AI Results */}
                {aiResults.length > 0 && (
                    <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">AI Predictions</h2>
                        <div className="space-y-4">
                            {aiResults.map((result) => (
                                <div
                                    key={result.id_ai_result}
                                    className="border border-gray-200 rounded-lg p-4"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">
                                                Predicted Class
                                            </label>
                                            <p className="text-sm text-gray-900 font-semibold">
                                                {result.predicted_class}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">
                                                Confidence
                                            </label>
                                            <p className="text-sm text-gray-900">
                                                {(result.confidence * 100).toFixed(2)}%
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">
                                                Created At
                                            </label>
                                            <p className="text-sm text-gray-900">
                                                {formatDate(result.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ECG Files */}
                {ecgFiles.length > 0 && (
                    <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">ECG Files</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {ecgFiles.map((file) => (
                                <div
                                    key={file.id_ecg_file}
                                    className="border border-gray-200 rounded-lg p-4"
                                >
                                    <img
                                        src={file.file_url}
                                        alt={file.file_name}
                                        className="w-full h-48 object-contain rounded-md mb-2"
                                    />
                                    <p className="text-sm font-medium text-gray-900">
                                        {file.file_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {formatDate(file.created_at)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Validation Section */}
                <div className="bg-white shadow-sm rounded-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-900">Validation</h2>
                        {!validation && !showCreateForm && (
                            <button
                                onClick={() => setShowCreateForm(true)}
                                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                            >
                                Add Validation
                            </button>
                        )}
                        {validation && (
                            <button
                                onClick={handleDeleteValidation}
                                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                            >
                                Delete Validation
                            </button>
                        )}
                    </div>

                    {/* Existing Validation Display */}
                    {validation && !showCreateForm && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Validation ID
                                    </label>
                                    <p className="text-sm text-gray-900">
                                        {validation.id_ecg_validation}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Created At
                                    </label>
                                    <p className="text-sm text-gray-900">
                                        {formatDate(validation.created_at)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Is Validated
                                    </label>
                                    <p className="text-sm">
                                        {validation.is_validated ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                ✓ Validated
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                ✗ Not Validated
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm font-medium text-gray-500">
                                        Diagnosis / Validation Results
                                    </label>
                                    <p className="text-sm text-gray-900 mt-1 whitespace-pre-wrap">
                                        {validation.diagnosis}
                                    </p>
                                </div>
                            </div>

                            {/* Attachments Display */}
                            {attachments.length > 0 && (
                                <div className="mt-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                        Validation Attachments ({attachments.length})
                                    </h3>
                                    <div className="space-y-4">
                                        {attachments.map((attachment) => (
                                            <div
                                                key={attachment.id_attachment}
                                                className="border border-gray-200 rounded-lg p-4"
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex items-center space-x-3">
                                                        {getFileIcon(attachment.file_type)}
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900">
                                                                {attachment.file_name}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                {formatFileSize(attachment.file_size)} •{' '}
                                                                {formatDate(attachment.created_at)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex space-x-2">
                                                        <a
                                                            href={attachment.file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                        >
                                                            Open
                                                        </a>
                                                        <button
                                                            onClick={() =>
                                                                handleDeleteAttachment(
                                                                    attachment.id_attachment,
                                                                    attachment.file_name
                                                                )
                                                            }
                                                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Preview */}
                                                {renderAttachmentPreview(attachment)}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {attachments.length === 0 && (
                                <div className="mt-6 text-center py-8 bg-gray-50 rounded-lg">
                                    <svg
                                        className="w-12 h-12 text-gray-400 mx-auto mb-2"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                                        />
                                    </svg>
                                    <p className="text-sm text-gray-500">
                                        No attachments uploaded for this validation
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Create Validation Form */}
                    {showCreateForm && (
                        <form onSubmit={handleCreateValidation} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="diagnosis"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    Diagnosis / Validation Results
                                </label>
                                <textarea
                                    id="diagnosis"
                                    value={diagnosis}
                                    onChange={(e) => setDiagnosis(e.target.value)}
                                    rows={4}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter detailed diagnosis and validation results..."
                                />
                            </div>

                            <div className="flex items-center">
                                <input
                                    id="is_validated"
                                    type="checkbox"
                                    checked={isValidated}
                                    onChange={(e) => setIsValidated(e.target.checked)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label
                                    htmlFor="is_validated"
                                    className="ml-2 block text-sm text-gray-700"
                                >
                                    AI results are correct (mark as validated)
                                </label>
                            </div>

                            <div>
                                <label
                                    htmlFor="attachments"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    Validation Attachments (Optional)
                                </label>
                                <p className="text-xs text-gray-500 mb-2">
                                    Upload videos, images, PDFs, or other files as validation
                                    evidence. You can select multiple files.
                                </p>
                                <input
                                    id="attachments"
                                    type="file"
                                    multiple
                                    onChange={handleFileChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                {attachmentFiles.length > 0 && (
                                    <p className="text-xs text-gray-600 mt-2">
                                        {attachmentFiles.length} file(s) selected:{' '}
                                        {attachmentFiles.map((f) => f.name).join(', ')}
                                    </p>
                                )}
                            </div>

                            <div className="flex space-x-3">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-blue-300 flex items-center"
                                >
                                    {submitting ? (
                                        <>
                                            <svg
                                                className="animate-spin h-4 w-4 text-white mr-2"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                            >
                                                <circle
                                                    className="opacity-25"
                                                    cx="12"
                                                    cy="12"
                                                    r="10"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                ></circle>
                                                <path
                                                    className="opacity-75"
                                                    fill="currentColor"
                                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                ></path>
                                            </svg>
                                            Creating...
                                        </>
                                    ) : (
                                        'Create Validation'
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateForm(false);
                                        setDiagnosis('');
                                        setIsValidated(false);
                                        setAttachmentFiles([]);
                                    }}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    {!validation && !showCreateForm && (
                        <div className="text-center py-12">
                            <svg
                                className="w-16 h-16 text-gray-400 mx-auto mb-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            <p className="text-gray-500 mb-4">
                                No validation exists for this transaction.
                            </p>
                            <p className="text-sm text-gray-400">
                                Click "Add Validation" to create one with diagnosis and supporting
                                attachments.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}