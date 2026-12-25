import { cleanNumber, findCertificate } from "@/features/certificates";
import { messageOf, recordProblem } from "@/features/logs";
import { allowRequest, isSameOrigin } from "@/lib/request";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ status: "invalid" }, { status: 403 });
  if (!(await allowRequest("certificate", 15, 600))) return Response.json({ status: "limited" }, { status: 429 });
  const body = (await request.json().catch(() => null)) as { number?: unknown } | null;
  const number = typeof body?.number === "string" ? cleanNumber(body.number) : null;
  if (!number) return Response.json({ status: "invalid" }, { status: 400 });
  try {
    const certificate = await findCertificate(number);
    return Response.json(certificate ? { status: "verified", certificate } : { status: "not-found" }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    await recordProblem({ area: "certificate", message: `A certificate could not be checked: ${messageOf(error)}`, page: "/verify-certificate" });
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
