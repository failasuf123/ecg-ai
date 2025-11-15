import { NextResponse } from 'next/server'

interface Params {
  params: {
    hospital_id: string
  }
}

export async function GET(req: Request, { params }: Params) {
  try {
    const { hospital_id } = params

    // Extract access token dari cookie
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    // Panggil backend API untuk mendapatkan invitations by hospital
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/invitations/list/${hospital_id}/`, {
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
          detail: data.detail || 'Failed to fetch hospital invitations',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error: unknown) {
    console.error('Error fetching hospital invitations:', error);
    return NextResponse.json(
      { 
        detail:  'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}