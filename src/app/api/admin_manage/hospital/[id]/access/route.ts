// app/api/admin-manage/hospitals/[id]/access/route.ts
// PATCH - Toggle Hospital Access

import { NextResponse } from "next/server";

const BASE_URL = process.env.BACKEND_URL;

export async function PATCH(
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
    const res = await fetch(`${BASE_URL}/api/v1/management/hospitals/${id}/access/`, { 
      method: "PATCH",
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