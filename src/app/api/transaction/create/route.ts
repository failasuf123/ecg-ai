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

    // Panggil backend API untuk membuat transaksi
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/transaction/ecg/create/`, {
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
          detail: data.detail || 'Failed to create transaction',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error) {
    console.error('Error creating transaction:', error)
    return NextResponse.json(
      { 
        detail: `Internal server error: ${error}`,
        success: false 
      }, 
      { status: 500 }
    )
  }
}