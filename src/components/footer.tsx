import type { ReactNode } from "react";

// Add your addresses here. The email one needs "mailto:" in front of it.
const EMAIL_HREF = "";
const LINKEDIN_HREF = "";
const GITHUB_HREF = "";

export function Footer() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-[720px] flex-wrap items-center justify-between gap-x-5 px-5 pb-7 text-sm text-muted-foreground">
      <p>© 2027 Moneystack</p>
      {/* The negative margin lines the last icon up with the page edge. */}
      <div className="-mr-3 flex">
        <IconLink href={EMAIL_HREF} label="Email">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </IconLink>
        <IconLink href={LINKEDIN_HREF} label="LinkedIn">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </IconLink>
        <IconLink href={GITHUB_HREF} label="GitHub">
          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
        </IconLink>
      </div>
    </footer>
  );
}

// Icon shapes are from Feather (feathericons.com, MIT license).
function IconLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="flex size-11 items-center justify-center hover:text-foreground"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </a>
  );
}
