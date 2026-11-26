import { validateEmail } from "@/lib/validation";

/**
 * POST /api/subscribe  { email }
 * Demo REST endpoint for the newsletter form. Validates server-side and
 * would hand off to an ESP (Mailchimp, Resend…) in production.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const result = validateEmail((body as { email?: unknown })?.email);
  if (!result.ok) return Response.json(result, { status: 422 });

  return Response.json({ ok: true, message: `You're on the list, ${result.email.split("@")[0]}! ⚡` }, { status: 201 });
}
