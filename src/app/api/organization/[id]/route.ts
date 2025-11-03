// src/app/api/organization/[id]/route.ts
import { NextResponse } from 'next/server'

interface Params {
  params: {
    id: string
  }
}

export async function GET(req: Request, { params }: Params) {
  try {
    const { id } = params

    // Validasi UUID
    if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return NextResponse.json(
        { 
          detail: 'Invalid hospital ID format',
          success: false 
        }, 
        { status: 400 }
      )
    }

    // Extract access token dari cookie
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    // Panggil backend API untuk mendapatkan detail hospital
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/hospitals/${id}/`, {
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
          detail: data.error || 'Failed to fetch hospital details',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error: any) {
    console.error('Error fetching hospital details:', error)
    return NextResponse.json(
      { 
        detail: 'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}