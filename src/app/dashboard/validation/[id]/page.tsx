'use client';

import {JSX, useEffect, useState} from 'react';
import { useParams, useRouter } from 'next/navigation';

const API_BASE_URL = process.env.NEXT_PUBLIC_FASTAPI_URL || 'http://localhost:8001';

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
    is_correct: boolean;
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

interface PageData {
    transaction: Transaction | null;
    ai_results: AIResult[];
    ecg_files: ECGFile[];
    validation: Validation | null;
    attachments: Attachment[];
}

// ============================================================================
// API SERVICE - BLACK BOX WRAPPER
// ============================================================================


class ValidationAPIService {
    private baseURL: string;

    constructor(baseURL: string = API_BASE_URL) {
        this.baseURL = baseURL;
    }

    async getPageData(transactionId: string): Promise<PageData> {
        try {
            const transactionResponse = await fetch(
                `${this.baseURL}/ecg-transaction/${transactionId}`,
                { method: 'GET' }
            );

            if (!transactionResponse.ok) {
                throw new Error(`Failed to fetch transaction: ${transactionResponse.status}`);
            }

            const transactionData = await transactionResponse.json();

            // Step 2: Try to get validation data
            const validationResponse = await fetch(
                `${this.baseURL}/ecg-validation/${transactionId}`,
                { method: 'GET' }
            );

            let validationData = null;
            let attachments: Attachment[] = [];

            if (validationResponse.ok) {
                const valData = await validationResponse.json();
                validationData = valData.validation || null;
                attachments = valData.attachments || [];
            }

            const transaction = transactionData.transaction || null;
            if (transaction) {
                transaction.is_validated = validationData !== null;
            }

            return {
                transaction: transaction,
                ai_results: transactionData.ai_results || [],
                ecg_files: transactionData.ecg_files || [],
                validation: validationData,
                attachments: attachments
            };
        } catch (error) {
            console.error('Error fetching page data:', error);
            throw error;
        }
    }

    /**
     * Create new validation with diagnosis
     */
    async createValidation(
        transactionId: string,
        diagnosis: string,
        isValidated: boolean,
        isCorrect: boolean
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
                    isCorrect: isCorrect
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
        formData.append('filename', file.name);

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
    const lowerType = fileType.toLowerCase().replace('.', '');

    if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(lowerType)) {
        return (
            <svg className="w-6 h-6 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
            </svg>
        );
    }

    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(lowerType)) {
        return (
            <svg className="w-6 h-6 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
        );
    }

    if (lowerType === 'pdf') {
        return (
            <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
            </svg>
        );
    }

    return (
        <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
        </svg>
    );
};

const renderAttachmentPreview = (attachment: Attachment): JSX.Element | null => {
    const lowerType = attachment.file_type.toLowerCase().replace('.', '');

    if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(lowerType)) {
        return (
            <video
                controls
                className="w-full rounded-md"
                style={{ maxHeight: '400px' }}
            >
                <source src={attachment.file_url} type={`video/${lowerType}`} />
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
    const [data, setData] = useState<PageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [diagnosis, setDiagnosis] = useState('');
    const [isValidated, setIsValidated] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
    const [submitting, setSubmitting] = useState(false);

    // Derived state for easier access
    const transaction = data?.transaction;
    const validation = data?.validation;
    const aiResults = data?.ai_results || [];
    const ecgFiles = data?.ecg_files || [];
    const attachments = data?.attachments || [];

    // ========================================================================
    // DATA FETCHING - SIMPLIFIED to single call
    // ========================================================================

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const pageData = await apiService.getPageData(transactionId);
            setData(pageData);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (transactionId) {
            fetchData();
        }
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
                isValidated,
                isCorrect,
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
            await fetchData();
            setShowCreateForm(false);
            setDiagnosis('');
            setIsValidated(false);
            setIsCorrect(false);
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
            await fetchData();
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
            await fetchData();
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
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Data</h2>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={() => router.push('/dashboard/validation')}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                    >
                        Back to Dashboard
                    </button>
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
                            {/*<div>*/}
                            {/*    <label className="text-sm font-medium text-gray-500">*/}
                            {/*        Patient Name*/}
                            {/*    </label>*/}
                            {/*    <p className="text-sm text-gray-900">*/}
                            {/*        {transaction.patient_name || 'Unknown'}*/}
                            {/*    </p>*/}
                            {/*</div>*/}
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
                                        Nurse Notes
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
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                Predicted Class: {result.predicted_class}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Confidence: {(result.confidence * 100).toFixed(2)}%
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-500">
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
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            ECG Files ({ecgFiles.length})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Is Correct
                                    </label>
                                    <p className="text-sm">
                                        {validation.is_correct ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                ✓ Correct
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                ✗ Not Correct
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
                                                    <div className="flex items-center">
                                                        {getFileIcon(attachment.file_type)}
                                                        <div className="ml-3">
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
                                    rows={6}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter your diagnosis and validation findings..."
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="attachments"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    Validation Attachments (Optional)
                                </label>
                                <input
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

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="isCorrect"
                                    checked={isCorrect}
                                    onChange={(e) => setIsCorrect(e.target.checked)}
                                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                />
                                <label htmlFor="isCorrect" className="ml-2 block text-sm text-gray-900">
                                    AI Result is Correct
                                </label>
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