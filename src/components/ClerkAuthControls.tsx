import { Show, SignInButton, UserButton, useUser } from '@clerk/react';
import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import type { StudentProfile } from '../types/locus';
import { MagneticButton } from './MagneticButton';

export const CLERK_PUBLISHABLE_KEY = (
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined
)?.trim();

export const isClerkEnabled = Boolean(CLERK_PUBLISHABLE_KEY);

function GoogleGlyph() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

/**
 * Syncs the authenticated Clerk user's name and email into the student profile
 * when those fields are not yet filled in.
 */
export function ClerkProfileSync({
  onSyncUser,
}: {
  onSyncUser: (updater: (prev: StudentProfile) => StudentProfile) => void;
}) {
  const { isSignedIn, user } = useUser();

  useEffect(() => {
    if (!isSignedIn || !user) return;
    const clerkName =
      user.fullName?.trim() ||
      [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
    const clerkEmail = user.primaryEmailAddress?.emailAddress?.trim() || '';

    if (!clerkName && !clerkEmail) return;

    onSyncUser((prev) => {
      const nextName = prev.fullName.trim() ? prev.fullName : clerkName;
      const nextEmail = prev.email.trim() ? prev.email : clerkEmail;
      if (nextName === prev.fullName && nextEmail === prev.email) {
        return prev;
      }
      return {
        ...prev,
        fullName: nextName,
        email: nextEmail,
      };
    });
  }, [isSignedIn, user, onSyncUser]);

  return null;
}

/**
 * Compact Google/Clerk Sign-In button or UserButton avatar for the top Navbar.
 */
export function ClerkNavbarAuth() {
  if (!isClerkEnabled) return null;

  return (
    <div className="flex items-center">
      <Show when="signed-out">
        <SignInButton mode="modal">
          <MagneticButton
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:border-[#36338B]/40 hover:bg-slate-50 dark:border-white/15 dark:bg-[#12121a] dark:text-slate-100 dark:hover:border-indigo-400/50 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GoogleGlyph />
            <span>Sign in</span>
          </MagneticButton>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'h-9 w-9 ring-1 ring-slate-200 dark:ring-white/20',
            },
          }}
        />
      </Show>
    </div>
  );
}

/**
 * "Continue with Google" shortcut banner inside Step 1 Profile Setup.
 */
export function ClerkProfileQuickSignIn() {
  const { user } = useUser();

  if (!isClerkEnabled) return null;

  return (
    <div className="mt-4">
      <Show when="signed-out">
        <SignInButton mode="modal">
          <MagneticButton
            type="button"
            className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 hover:border-[#36338B]/40 hover:bg-white dark:border-white/15 dark:bg-[#12121a] dark:text-slate-100 dark:hover:border-indigo-400/50 dark:hover:bg-[#161622] transition-colors cursor-pointer"
          >
            <GoogleGlyph />
            <span>Continue with Google to auto-fill profile</span>
          </MagneticButton>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <span className="inline-flex items-center gap-2 font-medium truncate">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span className="truncate">
              Signed in with Google{user?.primaryEmailAddress?.emailAddress ? ` (${user.primaryEmailAddress.emailAddress})` : ''}
            </span>
          </span>
        </div>
      </Show>
    </div>
  );
}
