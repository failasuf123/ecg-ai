// /api/signin/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { id_token } = await request.json();


    if (!id_token) {
      return NextResponse.json(
        { error: 'Google id_token is required' },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL;
    if (!backendUrl) {
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    const djangoResponse = await fetch(
      `${backendUrl}/api/v1/users/google/`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id_token }),
      }
    );


    if (!djangoResponse.ok) {
      let errorDetail = 'Authentication failed';
      try {
        const errorData = await djangoResponse.json();
        errorDetail = errorData.detail || errorDetail;
      } catch (error) {
        console.error( error);
        errorDetail = djangoResponse.statusText;
      }

      return NextResponse.json(
        { error: errorDetail },
        { status: djangoResponse.status }
      );
    }

    const data = await djangoResponse.json();
    console.log('✅ Backend authentication successful for user:', data.user?.email);

    const response = NextResponse.json({
      user: data.user,
      is_profile_complete: data.is_profile_complete,
    });

    // Store access token in httpOnly cookie
    if (data.access_token) {
      response.cookies.set({
        name: 'access_token',
        value: data.access_token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60,
        path: '/',
      });
      console.log('🔑 Access token stored in cookie');
    }

    return response;
  } catch (error) {
    console.error( error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}