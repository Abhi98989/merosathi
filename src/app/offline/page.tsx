import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-surface)] px-4 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.png" alt="Mero Digital Sathi" className="mb-4 h-16 w-16 rounded-full object-contain" />
      <h1 className="text-2xl font-bold text-[var(--color-primary)]">
        तपाईं अहिले अफलाइन हुनुहुन्छ / You are offline
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--color-text-secondary)]">
        इन्टरनेट जडान जाँच गरी पुनः प्रयास गर्नुहोस्। Please check your internet connection and try
        again.
      </p>
      <Link
        href="/ne"
        className="mt-6 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)]"
      >
        पुनः प्रयास गर्नुहोस् / Retry
      </Link>
    </div>
  );
}
