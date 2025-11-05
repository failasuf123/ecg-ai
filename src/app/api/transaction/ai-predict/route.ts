import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    // Extract access token dari cookie
    const accessToken = req.headers
      .get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    // Validasi field required
    if (!body.file_url) {
      return NextResponse.json(
        {
          detail: 'File URL is required',
          success: false,
        },
        { status: 400 },
      )
    }

    if (!body.transaction_id) {
      return NextResponse.json(
        {
          detail: 'Transaction ID is required',
          success: false,
        },
        { status: 400 },
      )
    }

    // Panggil backend API untuk upload file ECG
    const res = await fetch(
      `${process.env.BACKEND_URL}/api/v1/transaction/predict/`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      },
    )

    const data = await res.json()

    // Jika response tidak ok, return error
    if (res.ok) {
      return NextResponse.json(
        {
          success: true, // ← tambahkan field success
          message: data.message,
          data: data,
        },
        { status: res.status },
      )
    } else {
      return NextResponse.json(
        {
          success: false, // ← tambahkan field success
          message:
            data.message || data.detail || 'Failed to process AI prediction',
          errors: data.errors || null,
        },
        { status: res.status },
      )
    }
  } catch (error: any) {
    console.error('Error in making AI prediction:', error)
    return NextResponse.json(
      {
        success: false,
        detail: 'Internal Server Error',
      },
      { status: 500 },
    )
  }
}
