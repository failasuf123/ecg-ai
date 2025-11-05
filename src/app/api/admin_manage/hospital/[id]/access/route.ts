// /api/admin_manage/hospital/[id]/access
import { NextResponse } from "next/server";

const BASE_URL = process.env.BACKEND_URL;

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const accessToken = req.headers.get("cookie")
    ?.split("; ")
    .find((row) => row.startsWith("access_token="))
    ?.split("=")[1];

  if (!accessToken) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(`${BASE_URL}/api/v1/management/hospitals/${params.id}/access/`, {
    method: "PATCH",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
