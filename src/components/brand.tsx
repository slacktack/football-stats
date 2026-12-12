import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="wordmark" aria-label="Touchline home">
      <span className="sr-only">Touchline</span>
      <span className="dot-logo" aria-hidden="true" />
      {!compact && <i className="glint" aria-hidden="true" />}
    </Link>
  );
}
