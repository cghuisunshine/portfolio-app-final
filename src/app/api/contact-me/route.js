import { Resend } from "resend";

import { contactFormSchema } from "@/lib/contact-schema";

const resend =
  process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== ""
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

export async function POST(req) {
  try {
    const payload = await req.json();
    const parsed = contactFormSchema.safeParse(payload);

    if (!parsed.success) {
      return Response.json(
        {
          ok: false,
          message: "Invalid request data.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    if (!resend || !process.env.RESEND_FROM || !process.env.RESEND_TO) {
      return Response.json(
        {
          ok: false,
          message:
            "Email service is not configured. Set RESEND_API_KEY, RESEND_FROM, and RESEND_TO.",
        },
        { status: 500 },
      );
    }

    const { name, email, message } = parsed.data;
    const recipients = process.env.RESEND_TO.split(",")
      .map((recipient) => recipient.trim())
      .filter(Boolean);

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM,
      to: recipients,
      subject: `New portfolio contact from ${name}`,
      reply_to: email,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });

    if (error) {
      console.error("Resend error", error);
      return Response.json(
        { ok: false, message: "Failed to send message." },
        { status: 502 },
      );
    }

    return Response.json(
      { ok: true, message: "Email sent", id: data?.id ?? null },
      { status: 200 },
    );
  } catch (error) {
    console.error("Contact API error", error);
    return Response.json(
      { ok: false, message: "Unable to process request." },
      { status: 400 },
    );
  }
}

export function GET() {
  return Response.json(
    { error: "Method Not Allowed" },
    {
      status: 405,
      headers: { Allow: "POST" },
    },
  );
}
