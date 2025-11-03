import { useState, useCallback } from 'react';

export const useTransaction = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Create ECG Transaction
  const createTransaction = useCallback(async (transactionData:any) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/transaction/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transactionData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create transaction');
      }

      return data;
    } catch (err:any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get User Hospitals
  const getUserHospitals = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/transaction/hospitals');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch hospitals');
      }

      return data;
    } catch (err:any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get Hospital Doctors
  const getHospitalDoctors = useCallback(async (hospitalId:string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/transaction/doctors-list/${hospitalId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch doctors');
      }

      return data;
    } catch (err:any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createTransaction,
    getUserHospitals,
    getHospitalDoctors,
  };
};