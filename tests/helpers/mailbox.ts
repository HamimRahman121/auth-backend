import { testSetting } from "./test-environment";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${testSetting("MAILPIT_URL")}/api/v1/${path}`);
  if (!response.ok) throw new Error(`Mailpit answered ${response.status}`);
  return (await response.json()) as T;
}

/** The text of every email sent to this address, newest first. */
export async function readEmails(email: string): Promise<string[]> {
  const query = encodeURIComponent(`to:"${email}"`);
  const { messages } = await getJson<{ messages: { ID: string }[] }>(`search?query=${query}`);
  const emails = messages.map(({ ID }) => getJson<{ Text: string }>(`message/${ID}`));
  return (await Promise.all(emails)).map(({ Text }) => Text);
}

/** The confirmation link in the newest email to this address, and the token in it. */
export async function readConfirmationLink(
  email: string,
): Promise<{ link: string; token: string }> {
  const [newest] = await readEmails(email);
  const link = newest?.match(/https?:\/\/\S+\/verify-email\?token=\S+/)?.[0];
  const token = link && new URL(link).searchParams.get("token");
  if (!link || !token) throw new Error("No email with a confirmation link has arrived");
  return { link, token };
}
