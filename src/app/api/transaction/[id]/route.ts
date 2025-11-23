// src/app/api/transaction/[id]/route.ts.ts
import { NextResponse } from 'next/server'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> } 
) {
  try {
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    // Await the params to get the actual values
    const { id } = await params

    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/transaction/ecg/${id}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
    })

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json(
        { 
          detail: data.detail || 'Failed to fetch transaction',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error) {
    console.error('Error fetching transaction detail:', error)
    return NextResponse.json(
      { 
        detail: 'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}