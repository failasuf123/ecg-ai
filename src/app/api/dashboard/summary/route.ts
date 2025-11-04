// src/app/api/dashboard/summary/route.ts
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

    // Pastikan endpoint summary juga benar
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/dashboard/summary/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
    })

    // Handle non-JSON responses
    const contentType = res.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error(`Expected JSON response but got: ${contentType}`)
    }

    const data = await res.json()

    // Jika response tidak ok, return error
    if (!res.ok) {
      return NextResponse.json(
        { 
          detail: data.message || data.error || 'Failed to fetch dashboard summary',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error: any) {
    console.error('Error fetching dashboard summary:', error)
    return NextResponse.json(
      { 
        detail: error.message || 'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}