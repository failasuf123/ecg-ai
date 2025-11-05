'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Patient {
    id_patient: string;
    name: string;
    no_medical_record: string;
}

interface Transaction {
    id_ecg_transaction: string;
    created_at: string;
    status: string;
    is_validated: boolean;
    is_hospital_request: boolean;
    is_referred: boolean;
    notes_nurse_to_doctor: string | null;
    transaction_patient: Patient;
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
    file_type: string;
    file_url: string;
    file_name: string;
    file_size: number;
    created_at: string;
}

interface TransactionDetailsResponse {
    transaction: Transaction;
    validation: Validation | null;
    attachments: Attachment[];
}

export default function ValidationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const [data, setData] = useState<TransactionDetailsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [diagnosis, setDiagnosis] = useState('');
    const [isValidated, setIsValidated] = useState(false);
    const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchTransactionDetails();
    }, [resolvedParams.id]);

    const fetchTransactionDetails = async () => {
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8000/ecg-transaction/${resolvedParams.id}`);

            if (!response.ok) {
                throw new Error('Failed to fetch transaction details');
            }

            const result = await response.json();
            setData(result);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateValidation = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            // Step 1: Create validation record
            const validationResponse = await fetch('http://localhost:8000/ecg-validation/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id_ecg_transaction: resolvedParams.id,
                    diagnosis,
                    is_validated: isValidated,
                }),
            });

            if (!validationResponse.ok) {
                const errorData = await validationResponse.json();
                throw new Error(errorData.detail || 'Failed to create validation');
            }

            const validationResult = await validationResponse.json();
            const newValidationId = validationResult.data.id_ecg_validation;

            // Step 2: Upload all attachments
            if (attachmentFiles.length > 0) {
                const uploadPromises = attachmentFiles.map(async (file) => {
                    const formData = new FormData();
                    formData.append('file', file);

                    try {
                        const attachmentResponse = await fetch(
                            `http://localhost:8000/ecg-validation/attachment/create?id_ecg_validation=${newValidationId}`,
                            {
                                method: 'POST',
                                body: formData,
                            }
                        );

                        if (!attachmentResponse.ok) {
                            console.error(`Failed to upload ${file.name}`);
                            return { success: false, fileName: file.name };
                        }

                        return { success: true, fileName: file.name };
                    } catch (err) {
                        console.error(`Error uploading ${file.name}:`, err);
                        return { success: false, fileName: file.name };
                    }
                });

                const results = await Promise.all(uploadPromises);
                const failedUploads = results.filter(r => !r.success);

                if (failedUploads.length > 0) {
                    alert(`Validation created, but ${failedUploads.length} file(s) failed to upload: ${failedUploads.map(f => f.fileName).join(', ')}`);
                }
            }

            // Step 3: Refresh data and reset form
            await fetchTransactionDetails();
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
        if (!data?.validation) return;

        if (!confirm('Are you sure you want to delete this validation? All attachments will also be deleted.')) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:8000/ecg-validation/${data.validation.id_ecg_validation}`,
                {
                    method: 'DELETE',
                }
            );

            if (!response.ok) {
                throw new Error('Failed to delete validation');
            }

            await fetchTransactionDetails();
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
            const response = await fetch(
                `http://localhost:8000/ecg-validation/attachment/${attachmentId}`,
                {
                    method: 'DELETE',
                }
            );

            if (!response.ok) {
                throw new Error('Failed to delete attachment');
            }

            await fetchTransactionDetails();
            alert('Attachment deleted successfully!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete attachment');
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const getFileIcon = (fileType: string) => {
        const lowerType = fileType.toLowerCase();

        // Video files
        if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(lowerType)) {
            return (
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
            );
        }

        // Image files
        if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(lowerType)) {
            return (
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            );
        }

        // PDF files
        if (lowerType === 'pdf') {
            return (
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
            );
        }

        // Default file icon
        return (
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        );
    };

    const renderAttachmentPreview = (attachment: Attachment) => {
        const lowerType = attachment.file_type.toLowerCase();

        // Video preview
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

        // Image preview
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(lowerType)) {
            return (
                <img
                    src={attachment.file_url}
                    alt={attachment.file_name}
                    className="w-full rounded-md object-contain"
                    style={{ maxHeight: '300px' }}
                />
            );
        }

        // PDF preview (link to open in new tab)
        if (lowerType === 'pdf') {
            return (
                <a
                    href={attachment.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center p-8 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
                >
                    <div className="text-center">
                        <svg className="w-16 h-16 text-red-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        <p className="text-sm text-gray-600">Click to open PDF</p>
                    </div>
                </a>
            );
        }

        // Default: link to download
        return (
            <a
                href={attachment.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center p-8 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
            >
                <div className="text-center">
                    <svg className="w-16 h-16 text-gray-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-sm text-gray-600">Click to download</p>
                </div>
            </a>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-lg text-gray-600">Loading...</div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-lg text-red-600 mb-4">Error: {error || 'Transaction not found'}</div>
                    <button
                        onClick={() => router.push('/dashboard/validation')}
                        className="text-blue-600 hover:text-blue-900"
                    >
                        Back to Validation Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const { transaction, validation, attachments } = data;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/dashboard/validation')}
                        className="text-blue-600 hover:text-blue-900 mb-4 flex items-center"
                    >
                        ← Back to Validation Dashboard
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Transaction Details</h1>
                </div>

                {/* Transaction Information */}
                <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Transaction Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Transaction ID</label>
                            <p className="text-sm text-gray-900">{transaction.id_ecg_transaction}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Created At</label>
                            <p className="text-sm text-gray-900">{formatDate(transaction.created_at)}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Patient Name</label>
                            <p className="text-sm text-gray-900">{transaction.transaction_patient.name}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Medical Record No.</label>
                            <p className="text-sm text-gray-900">{transaction.transaction_patient.no_medical_record}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Status</label>
                            <p className="text-sm">
                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                    {transaction.status}
                                </span>
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Validated</label>
                            <p className="text-sm">
                                {transaction.is_validated ? (
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        Yes
                                    </span>
                                ) : (
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                        No
                                    </span>
                                )}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Hospital Request</label>
                            <p className="text-sm text-gray-900">{transaction.is_hospital_request ? 'Yes' : 'No'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Referred</label>
                            <p className="text-sm text-gray-900">{transaction.is_referred ? 'Yes' : 'No'}</p>
                        </div>
                        {transaction.notes_nurse_to_doctor && (
                            <div className="md:col-span-2">
                                <label className="text-sm font-medium text-gray-500">Notes (Nurse to Doctor)</label>
                                <p className="text-sm text-gray-900 mt-1">{transaction.notes_nurse_to_doctor}</p>
                            </div>
                        )}
                    </div>
                </div>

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

                    {/* Show existing validation */}
                    {validation && !showCreateForm && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Validation ID</label>
                                    <p className="text-sm text-gray-900">{validation.id_ecg_validation}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Created At</label>
                                    <p className="text-sm text-gray-900">{formatDate(validation.created_at)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Is Validated</label>
                                    <p className="text-sm">
                                        {validation.is_validated ? (
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                Yes
                                            </span>
                                        ) : (
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                No
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm font-medium text-gray-500">Diagnosis</label>
                                    <p className="text-sm text-gray-900 mt-1">{validation.diagnosis}</p>
                                </div>
                            </div>

                            {/* Attachments Display */}
                            {attachments && attachments.length > 0 && (
                                <div className="mt-6">
                                    <label className="text-sm font-medium text-gray-500 mb-3 block">
                                        Validation Attachments ({attachments.length})
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {attachments.map((attachment) => (
                                            <div
                                                key={attachment.id_attachment}
                                                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                                            >
                                                {/* Attachment Header */}
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-2">
                                                        {getFileIcon(attachment.file_type)}
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900 truncate" style={{ maxWidth: '200px' }}>
                                                                {attachment.file_name}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                {attachment.file_type.toUpperCase()} • {formatFileSize(attachment.file_size)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Attachment Preview */}
                                                <div className="mb-3">
                                                    {renderAttachmentPreview(attachment)}
                                                </div>

                                                {/* Attachment Footer */}
                                                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                                                    <p className="text-xs text-gray-500">
                                                        Uploaded: {formatDate(attachment.created_at)}
                                                    </p>
                                                    <button
                                                        onClick={() => handleDeleteAttachment(attachment.id_attachment, attachment.file_name)}
                                                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {attachments && attachments.length === 0 && (
                                <div className="mt-6 text-center py-8 bg-gray-50 rounded-lg">
                                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    <p className="text-sm text-gray-500">No attachments uploaded for this validation</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Create validation form */}
                    {showCreateForm && (
                        <form onSubmit={handleCreateValidation} className="space-y-4">
                            <div>
                                <label htmlFor="diagnosis" className="block text-sm font-medium text-gray-700 mb-1">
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
                                <label htmlFor="is_validated" className="ml-2 block text-sm text-gray-700">
                                    AI results are correct (mark as validated)
                                </label>
                            </div>

                            <div>
                                <label htmlFor="attachments" className="block text-sm font-medium text-gray-700 mb-1">
                                    Validation Attachments (Optional)
                                </label>
                                <p className="text-xs text-gray-500 mb-2">
                                    Upload videos, images, PDFs, or other files as validation evidence. You can select multiple files.
                                </p>
                                <input
                                    id="attachments"
                                    type="file"
                                    multiple
                                    accept="video/*,image/*,application/pdf"
                                    onChange={(e) => {
                                        if (e.target.files) {
                                            setAttachmentFiles(Array.from(e.target.files));
                                        }
                                    }}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                {attachmentFiles.length > 0 && (
                                    <div className="mt-2 space-y-1">
                                        <p className="text-xs text-gray-600 font-medium">Selected files ({attachmentFiles.length}):</p>
                                        {attachmentFiles.map((file, index) => (
                                            <p key={index} className="text-xs text-gray-500 pl-2">
                                                • {file.name} ({formatFileSize(file.size)})
                                            </p>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center gap-2"
                                >
                                    {submitting ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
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
                            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p className="text-gray-500 mb-4">
                                No validation exists for this transaction.
                            </p>
                            <p className="text-sm text-gray-400">
                                Click "Add Validation" to create one with diagnosis and supporting attachments.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}