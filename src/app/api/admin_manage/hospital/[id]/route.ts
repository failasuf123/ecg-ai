// app/api/admin-manage/hospital/[id]/route.ts
// GET - Detail Hospital

import { NextResponse } from "next/server";

const BASE_URL = process.env.BACKEND_URL;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> } 
) {
  const { id } = await params; 
  
  const accessToken = req.headers.get("cookie")
    ?.split("; ")
    .find((row) => row.startsWith("access_token="))
    ?.split("=")[1];

  if (!accessToken) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  try {
    const res = await fetch(`${BASE_URL}/api/v1/management/hospitals/${id}/`, { 
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error( error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}