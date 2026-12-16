export type OrderEmailPayload = {
  to: string;
  customerName: string;
  orderId: number;
  status: string;
  statusNote?: string | null;
  courierName?: string | null;
  trackingId?: string | null;
};

export type EmailSendResult =
  | { sent: true; provider: 'postmark' }
  | { sent: false; provider: 'none'; reason: string };

function buildPlainText(payload: OrderEmailPayload): string {
  const lines = [
    `Hi ${payload.customerName},`,
    '',
    `Your StockFlow order #${payload.orderId} is now: ${payload.status}.`,
  ];

  if (payload.status === 'Processing' && payload.statusNote) {
    lines.push('', 'Message from our team:', payload.statusNote);
  }
  if (payload.status === 'Shipped') {
    if (payload.courierName) lines.push('', `Carrier: ${payload.courierName}`);
    if (payload.trackingId) lines.push(`Tracking number: ${payload.trackingId}`);
  }
  if (payload.statusNote && payload.status !== 'Processing') {
    lines.push('', payload.statusNote);
  }

  lines.push('', 'Thank you for shopping with StockFlow.');
  return lines.join('\n');
}

/** Sends via Postmark when POSTMARK_SERVER_TOKEN + POSTMARK_FROM_EMAIL are set. */
export async function sendOrderStatusEmail(
  payload: OrderEmailPayload
): Promise<EmailSendResult> {
  const token = process.env.POSTMARK_SERVER_TOKEN;
  const from = process.env.POSTMARK_FROM_EMAIL;

  if (!token || !from) {
    return { sent: false, provider: 'none', reason: 'postmark_not_configured' };
  }

  const subject = `Order #${payload.orderId} — ${payload.status}`;
  const textBody = buildPlainText(payload);

  const res = await fetch('https://api.postmarkapp.com/email', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Postmark-Server-Token': token,
    },
    body: JSON.stringify({
      From: from,
      To: payload.to,
      Subject: subject,
      TextBody: textBody,
      MessageStream: process.env.POSTMARK_MESSAGE_STREAM || 'outbound',
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error('[postmark] send failed:', err);
    return { sent: false, provider: 'none', reason: 'postmark_api_error' };
  }

  return { sent: true, provider: 'postmark' };
}