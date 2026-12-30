import { contactEmail } from "../data/contact";

export function formatInquiry(subject, entries) {
  const paragraphs = ["Hi Pamela,"];
  for (const [prompt, value] of entries) {
    const answer = value.trim().replace(/\r\n?|\n/g, "\r\n");
    if (answer) paragraphs.push(prompt + "\r\n" + answer);
  }
  const body = paragraphs.join("\r\n\r\n");
  return {
    text: `To: ${contactEmail}\r\nSubject: ${subject}\r\n\r\n${body}`,
    href: `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  };
}
