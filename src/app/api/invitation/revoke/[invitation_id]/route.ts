import { NextResponse } from 'next/server'

interface Params {
  params: {
    invitation_id: string
  }
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    const { invitation_id } = params

    // Extract access token dari cookie
    const accessToken = req.headers.get('cookie')
      ?.split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1]

    if (!accessToken) {
      return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 })
    }

    // Panggil backend API untuk revoke invitation
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/users/invitations/revoke/${invitation_id}/`, {
      method: 'DELETE',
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
          detail: data.detail || 'Failed to revoke invitation',
          success: false 
        }, 
        { status: res.status }
      )
    }

    return NextResponse.json(data, { status: res.status })
  } catch (error: unknown) {
    console.error('Error revoking invitation:', error);
    return NextResponse.json(
      { 
        detail:'Internal Server Error',
        success: false 
      }, 
      { status: 500 }
    )
  }
}