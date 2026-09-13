const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";
const TO = "greatmediaenterprise@gmail.com";

const b64 = (s: string) =>
  btoa(Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join(""));
const header = (v: string) => (/^[\x00-\x7F]*$/.test(v) ? v : `=?UTF-8?B?${b64(v)}?=`);

function createRawEmail(to: string, subject: string, body: string, replyTo?: string): string {
  const lines = [
    `To: ${to}`,
    `Subject: ${header(subject)}`,
    ...(replyTo ? [`Reply-To: ${replyTo}`] : []),
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
  ];
  return b64(lines.join("\r\n"))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** Sends a notification to the Great Media Checker inbox. Never throws. */
export async function notifyInbox(subject: string, body: string, replyTo?: string) {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["GOOGLE_MAIL_API_KEY"];
  if (!lovableKey || !connectionKey) {
    console.error("notifyInbox: email credentials are not configured");
    return false;
  }

  try {
    const response = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": connectionKey,
      },
      body: JSON.stringify({ raw: createRawEmail(TO, subject, body, replyTo) }),
    });
    if (!response.ok) {
      console.error(`notifyInbox failed [${response.status}]: ${await response.text()}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("notifyInbox error", error);
    return false;
  }
}
