export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

export function middleware() {
  // Disable all pre-rendering & force client-side
  return new Response(null, {
    headers: {
      "x-middleware-cache": "no-cache"
    }
  });
}
