export async function notifySlack(webhookUrl: string, payload: { text: string }): Promise<void> {
  if (!webhookUrl) return; // no-op when unconfigured (keeps demo runnable without Slack)
  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
