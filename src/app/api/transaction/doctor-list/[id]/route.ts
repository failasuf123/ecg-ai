import { NextResponse } from 'next/server'

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Extract access token dari cookie
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params

    // Panggil backend API untuk mendapatkan dokter-dokter di rumah sakit
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/transaction/hospitals/${id}/doctors/`, {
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
          detail: data.detail || 'Failed to fetch doctors',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error: any) {
    console.error('Error fetching hospital doctors:', error)
    return NextResponse.json(
      { 
        detail: 'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}