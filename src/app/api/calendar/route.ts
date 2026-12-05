import { getCalendarPayload } from "@/lib/calendar";

export async function GET() {
  const payload = await getCalendarPayload();
  return Response.json(payload);
}
