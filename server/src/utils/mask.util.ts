export function maskSecret(
  secret: string | undefined | null,
  visibleStart = 4,
  visibleEnd = 4,
  maskChar = '*'
): string {
  if (!secret) {
    return '[EMPTY]';
  }

  const len = secret.length;

  if (len <= visibleStart + visibleEnd) {
    return maskChar.repeat(Math.max(len, 4));
  }

  const start = secret.slice(0, visibleStart);
  const end = visibleEnd > 0 ? secret.slice(-visibleEnd) : '';
  const maskedLength = len - visibleStart - visibleEnd;

  return `${start}${maskChar.repeat(maskedLength)}${end}`;
}
