// src/app/api/dashboard/recent-transactions/route.ts
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    // Extract access token dari cookie
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    // Panggil backend API untuk mendapatkan recent transactions
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/transactions/dashboard/recent-transactions/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
    })

    const data = await res.json()

    // Jika response tidak ok, return error
    if (!res.ok) {
      return NextResponse.json(
        { 
          detail: data.message || data.error || 'Failed to fetch recent transactions',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error: any) {
    console.error('Error fetching recent transactions:', error)
    return NextResponse.json(
      { 
        detail: 'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}