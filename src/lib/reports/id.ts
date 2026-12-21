const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
export const REPORT_ID_LENGTH = 10;
const ID_PATTERN = /^[A-Za-z0-9]{10}$/;

export function newReportId(): string {
  let id = "";
  while (id.length < REPORT_ID_LENGTH) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    for (const b of bytes) {
      if (b < 248 && id.length < REPORT_ID_LENGTH) id += ALPHABET[b % 62];
    }
  }
  return id;
}

export function isValidReportId(value: string): boolean {
  return ID_PATTERN.test(value);
}
