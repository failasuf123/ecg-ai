// src/lib/organization.ts

 export async function getHospitalsServer() {
    try {
      // Di server component, kita bisa langsung call API route kita
      const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/organization/get-all`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // cache: 'no-store' // jika data sering berubah
      })
  
      const data = await response.json()
  
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch hospitals')
      }
  
      return data
    } catch (error) {
      console.error('Error in getHospitalsServer:', error)
      throw error
    }
  }
  
  export async function getHospitalDetailServer(hospitalId: string) {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/organization/${hospitalId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
  
      const data = await response.json()
  
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch hospital details')
      }
  
      return data
    } catch (error) {
      console.error('Error in getHospitalDetailServer:', error)
      throw error
    }
  }