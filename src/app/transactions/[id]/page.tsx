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

interface Video {
    id_video: string;
    id_ecg_validation: string;
    video_url: string;
    created_at: string;
}

interface TransactionDetailsResponse {
    transaction: Transaction;
    validation: Validation | null;
    video: Video | null;
}

export default function TransactionDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const [data, setData] = useState<TransactionDetailsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [diagnosis, setDiagnosis] = useState('');
    const [isValidated, setIsValidated] = useState(false);
    const [videoFile, setVideoFile] = useState<File | null>(null);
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

            if (videoFile) {
                const formData = new FormData();
                formData.append('video', videoFile);

                const videoResponse = await fetch(
                    `http://localhost:8000/ecg-validation/video/create?id_ecg_validation=${newValidationId}`,
                    {
                        method: 'POST',
                        body: formData,
                    }
                );

                if (!videoResponse.ok) {
                    console.error('Failed to upload video, but validation was created');
                }
            }

            await fetchTransactionDetails();

            setShowCreateForm(false);
            setDiagnosis('');
            setIsValidated(false);
            setVideoFile(null);

            alert('Validation created successfully!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to create validation');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteValidation = async () => {
        if (!data?.validation) return;

        if (!confirm('Are you sure you want to delete this validation?')) {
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

            // Refresh data
            await fetchTransactionDetails();
            alert('Validation deleted successfully!');
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete validation');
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
                        onClick={() => router.push('/transactions')}
                        className="text-blue-600 hover:text-blue-900"
                    >
                        Back to Transactions
                    </button>
                </div>
            </div>
        );
    }

    const { transaction, validation, video } = data;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/transactions')}
                        className="text-blue-600 hover:text-blue-900 mb-4 flex items-center"
                    >
                        ← Back to Transactions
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
                        <div className="space-y-4">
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
                                    <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded">{validation.diagnosis}</p>
                                </div>
                            </div>

                            {/* Video section */}
                            {video && (
                                <div className="mt-6">
                                    <label className="text-sm font-medium text-gray-500 block mb-2">Validation Video</label>
                                    <video
                                        controls
                                        className="w-full max-w-2xl rounded-lg"
                                        src={video.video_url}
                                    >
                                        Your browser does not support the video tag.
                                    </video>
                                    <p className="text-xs text-gray-500 mt-2">Uploaded: {formatDate(video.created_at)}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Create validation form */}
                    {showCreateForm && (
                        <form onSubmit={handleCreateValidation} className="space-y-4">
                            <div>
                                <label htmlFor="diagnosis" className="block text-sm font-medium text-gray-700 mb-1">
                                    Diagnosis
                                </label>
                                <textarea
                                    id="diagnosis"
                                    value={diagnosis}
                                    onChange={(e) => setDiagnosis(e.target.value)}
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter diagnosis details..."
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
                                    Mark as validated
                                </label>
                            </div>

                            <div>
                                <label htmlFor="video" className="block text-sm font-medium text-gray-700 mb-1">
                                    Validation Video (Optional)
                                </label>
                                <input
                                    id="video"
                                    type="file"
                                    accept="video/*"
                                    onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                                >
                                    {submitting ? 'Creating...' : 'Create Validation'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateForm(false);
                                        setDiagnosis('');
                                        setIsValidated(false);
                                        setVideoFile(null);
                                    }}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    {!validation && !showCreateForm && (
                        <p className="text-gray-500 text-center py-8">
                            No validation exists for this transaction. Click "Add Validation" to create one.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}