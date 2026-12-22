import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type AppointmentPayload = {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  preferredDate?: string;
  preferredTime?: string;
  message?: string;
};

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "appointments.json");

function isValid(payload: AppointmentPayload) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneDigits = (payload.phone ?? "").replace(/\D/g, "");

  return (
    (payload.name ?? "").trim().length >= 2 &&
    emailPattern.test((payload.email ?? "").trim()) &&
    phoneDigits.length === 10 &&
    Boolean(payload.service) &&
    Boolean(payload.preferredDate) &&
    Boolean(payload.preferredTime)
  );
}

export async function POST(request: Request) {
  const payload = (await request.json()) as AppointmentPayload;

  if (!isValid(payload)) {
    return Response.json(
      { ok: false, error: "Please check the appointment details." },
      { status: 400 },
    );
  }

  const record = {
    ...payload,
    createdAt: new Date().toISOString(),
  };

  try {
    await mkdir(DATA_DIR, { recursive: true });
    let existing: unknown[] = [];
    try {
      existing = JSON.parse(await readFile(DATA_FILE, "utf8")) as unknown[];
    } catch {
      existing = [];
    }
    existing.push(record);
    await writeFile(DATA_FILE, JSON.stringify(existing, null, 2), "utf8");
  } catch {
    // Keep the request successful even if local persistence is unavailable.
  }

  return Response.json({ ok: true });
}
