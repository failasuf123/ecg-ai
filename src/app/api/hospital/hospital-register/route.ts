import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/hospitals/create/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    })

    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch (error) {
    console.error('Error creating hospital:', error)
    return NextResponse.json({ detail: `Internal server error: ${error}` }, { status: 500 })
  }
}
