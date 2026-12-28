import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';

/**
 * Contact / demo-request lead pipeline (reference implementation pattern).
 *
 * POST /api/contact
 *  1. Validates the payload (name + email required).
 *  2. Logs the lead's id or the error status, never what the visitor typed.
 *  3. Sends it with the TYASHIN_API_KEY binding, and waits for the answer, to the
 *     Tyashin **Contact Form & Lead Capture** plugin
 *     (`/api/v1/contact/public/submit`, X-API-Key auth). The plugin owns the
 *     inbox, CRM sync, email and Slack destinations — this route invents none.
 *     Without the secret the form says the message was not sent.
 *  4. Honeypot field `website` silently drops bots; `renderedAt` (set when the
 *     form mounts) is passed through so the plugin's 2-second time-trap works.
 *
 * Setup (secret name, plugin settings, smoke test): docs/CONTACT-FORM.md.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOPICS = ['Demo', 'Pricing', 'Agency / multi-client', 'Platform / embedding', 'Privacy & security', 'Other'];

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

const SEND_FAILED = 'We could not send your message. Please try again.';

function platform(): { apiKey?: string; apiUrl: string } {
  let env: Record<string, unknown> = {};
  try {
    env = getCloudflareContext().env as Record<string, unknown>;
  } catch {
    // No Cloudflare context (plain next dev): process.env only.
  }
  const pick = (k: string) => (env[k] ?? process.env[k]) as string | undefined;
  return {
    apiKey: pick('TYASHIN_API_KEY') || undefined,
    apiUrl: pick('TYASHIN_API_URL') || 'https://website-api.tyashin.com',
  };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  if (str(body.website, 200)) return NextResponse.json({ ok: true }); // honeypot

  const name = str(body.name, 100);
  const email = str(body.email, 200);
  const company = str(body.company, 200);
  const topicRaw = str(body.topic, 60);
  const topic = TOPICS.includes(topicRaw) ? topicRaw : 'Other';
  const volume = str(body.volume, 60);
  const message = str(body.message, 5000);
  const renderedAt = Number(body.renderedAt);

  if (!name) return NextResponse.json({ ok: false, error: 'Please add your name.' }, { status: 400 });
  if (!email || !EMAIL_RE.test(email))
    return NextResponse.json({ ok: false, error: 'Please add a valid work email.' }, { status: 400 });

  const { apiKey, apiUrl } = platform();
  if (!apiKey) {
    console.error('LEAD: no TYASHIN_API_KEY binding, nothing was sent');
    return NextResponse.json({ ok: false, error: SEND_FAILED }, { status: 503 });
  }

  try {
    const res = await fetch(`${apiUrl}/api/v1/contact/public/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        // Signed by dispatch; lets the platform see the visitor, not this Worker.
        'X-Tyashin-Visitor': request.headers.get('x-tyashin-visitor') ?? '',
      },
      body: JSON.stringify({
        name,
        email,
        company: company || undefined,
        category: topic,
        subject: `YOM website: ${topic}`,
        message: [message, volume ? `Monthly events: ${volume}` : ''].filter(Boolean).join('\n\n') || undefined,
        source: 'yom-website-contact',
        renderedAt: Number.isFinite(renderedAt) && renderedAt > 0 ? renderedAt : undefined,
        pageUrl: request.headers.get('referer')?.slice(0, 500) || undefined,
        metadata: { company, topic, volume },
      }),
    });
    const data = (await res.json().catch(() => null)) as { data?: { id?: number } } | null;
    if (!res.ok) {
      console.error(`LEAD: the platform answered ${res.status}`);
      return NextResponse.json({ ok: false, error: SEND_FAILED }, { status: 502 });
    }
    console.log(`LEAD: stored, id ${data?.data?.id ?? 'unknown'}`);
  } catch (err) {
    console.error(`LEAD: the platform could not be reached (${String(err)})`);
    return NextResponse.json({ ok: false, error: SEND_FAILED }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
