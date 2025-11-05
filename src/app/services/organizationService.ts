// // src/services/organizationService.ts
// import { cookies } from 'next/headers'

// export async function getUserHospitals() {
//   try {
//     const cookieStore = cookies()
//     const accessToken = cookieStore.get('access_token')?.value

//     if (!accessToken) {
//       throw new Error('Unauthorized')
//     }

//     const response = await fetch(`${process.env.BACKEND_URL}/api/v1/users/hospitals/`, {
//       method: 'GET',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${accessToken}`,
//       },
//       cache: 'no-store' // atau 'force-cache' jika data tidak sering berubah
//     })

//     const data = await response.json()

//     if (!response.ok) {
//       throw new Error(data.error || 'Failed to fetch hospitals')
//     }

//     return data
//   } catch (error) {
//     console.error('Error in getUserHospitals:', error)
//     throw error
//   }
// }

// export async function getHospitalDetail(hospitalId: string) {
//   try {
//     const cookieStore = cookies()
//     const accessToken = cookieStore.get('access_token')?.value

//     if (!accessToken) {
//       throw new Error('Unauthorized')
//     }

//     const response = await fetch(`${process.env.BACKEND_URL}/api/v1/users/hospitals/${hospitalId}/`, {
//       method: 'GET',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${accessToken}`,
//       },
//       cache: 'no-store'
//     })

//     const data = await response.json()

//     if (!response.ok) {
//       throw new Error(data.error || 'Failed to fetch hospital details')
//     }

//     return data
//   } catch (error) {
//     console.error('Error in getHospitalDetail:', error)
//     throw error
//   }
// }