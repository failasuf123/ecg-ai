import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    // Extract access token dari cookie
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    // Panggil backend API untuk accept invitation
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/invitations/accept/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    })

    const data = await res.json()

    // Jika response tidak ok, return error
    if (!res.ok) {
      return NextResponse.json(
        { 
          detail: data.detail || 'Failed to accept invitation',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error: unknown) {
    console.error('Error accepting invitation:', error);
    return NextResponse.json(
      { 
        detail:  'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}