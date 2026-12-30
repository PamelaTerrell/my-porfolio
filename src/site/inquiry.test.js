import { expect, test } from "vitest";
import { formatInquiry } from "./inquiry";

test.each(["Product development inquiry", "Creative collaboration"])(
  "%s preserves the same formatted answers in mail and clipboard",
  (subject) => {
    const draft = formatInquiry(subject, [
      ["Introduction", "  Renée & Co.  "],
      ["Idea", "A + B?\n50% #1"],
      ["Optional", "   "],
    ]);
    const url = new URL(draft.href);
    const body = "Hi Pamela,\r\n\r\nIntroduction\r\nRenée & Co.\r\n\r\nIdea\r\nA + B?\r\n50% #1";
    expect(url.protocol).toBe("mailto:");
    expect(url.pathname).toBe("agentpamelajterrell@gmail.com");
    expect(url.searchParams.get("subject")).toBe(subject);
    expect(url.searchParams.get("body")).toBe(body);
    expect(draft.text).toBe(`To: ${url.pathname}\r\nSubject: ${subject}\r\n\r\n${body}`);
  },
);
