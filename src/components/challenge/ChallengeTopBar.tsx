"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart2,
  Bell,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Settings,
  X,
} from "lucide-react";
import { CHALLENGE_HUB_CONFIG, PROJECT_31_CONFIG } from "@/lib/challenge/config";
import {
  type ChallengeUser,
  type InboxMessage,
  isChallengeOrganizer,
  markAllInboxRead,
  requestPasswordReset,
  signOutChallenge,
  updateChallengeProfile,
} from "@/lib/challenge/store";
import { ParticipantAvatar } from "@/components/challenge/ChallengeCoverArt";

export function ChallengeTopBar({
  user,
  inbox = [],
  onInboxRead,
  onProfileUpdated,
  onOpenMyProgress,
  showMyProgressPill = true,
  organizerPreview = false,
  onToggleOrganizerPreview,
}: {
  user: ChallengeUser | null;
  inbox?: InboxMessage[];
  onInboxRead?: () => void;
  onProfileUpdated?: () => void;
  onOpenMyProgress?: () => void;
  showMyProgressPill?: boolean;
  organizerPreview?: boolean;
  onToggleOrganizerPreview?: () => void;
}) {
  const router = useRouter();
  const [inboxOpen, setInboxOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [displayName, setDisplayName] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [sendingReset, setSendingReset] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");

  const unreadCount = inbox.filter((m) => !m.read).length;
  const showOrganizerControl = isChallengeOrganizer(user) && Boolean(onToggleOrganizerPreview);

  async function handleToggleInbox() {
    const next = !inboxOpen;
    setInboxOpen(next);
    setMenuOpen(false);
    if (next && user && unreadCount > 0) {
      await markAllInboxRead(user.id);
      onInboxRead?.();
    }
  }

  function openProfileModal() {
    setDisplayName(user?.name || "");
    setProfileMessage("");
    setProfileError("");
    setResetMessage("");
    setResetError("");
    setMenuOpen(false);
    setInboxOpen(false);
    setProfileOpen(true);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileMessage("");
    setProfileError("");

    try {
      const res = await updateChallengeProfile({ name: displayName });
      if (res.error || !res.user) {
        setProfileError(res.error || "Unable to save profile.");
        return;
      }
      setDisplayName(res.user.name);
      setProfileMessage("Profile updated.");
      (onProfileUpdated ?? onInboxRead)?.();
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSendPasswordReset() {
    if (!user?.email) return;
    setSendingReset(true);
    setResetMessage("");
    setResetError("");

    try {
      const res = await requestPasswordReset(user.email);
      if (res.error) {
        setResetError(res.error);
        return;
      }
      setResetMessage(`Password reset link sent to ${user.email}.`);
    } finally {
      setSendingReset(false);
    }
  }

  async function handleSignOut() {
    await signOutChallenge();
    setMenuOpen(false);
    setProfileOpen(false);
    router.push("/challenge/auth");
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-[#EBEBEB] bg-white">
        <div className="flex h-full w-full max-w-full items-center justify-between px-5 sm:px-8 lg:px-10">
          {/* Left: Brand */}
          <Link
            href="/challenge/portal"
            className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-[#111111] transition hover:opacity-80"
          >
            <span className="flex h-9 w-14 items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#0D1624] p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={CHALLENGE_HUB_CONFIG.logoUrl}
                alt={CHALLENGE_HUB_CONFIG.name}
                className="h-full w-full object-contain"
              />
            </span>
            <span>{CHALLENGE_HUB_CONFIG.name}</span>
          </Link>

          {/* Right: Organizer Preview (only for Ankur), Bell Inbox, My Progress Pill, Avatar Menu */}
          <div className="relative flex items-center gap-2.5">
            {showOrganizerControl && (
              <button
                type="button"
                onClick={onToggleOrganizerPreview}
                title="Only visible to you as organizer: temporarily unlock all 31 days to test/review"
                className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold transition sm:inline-flex ${
                  organizerPreview
                    ? "border-[#22C55E] bg-[#F0FDF4] text-[#15803D]"
                    : "border-[#E5E7EB] bg-[#FAFAFA] text-[#4B5563] hover:bg-[#F3F4F6]"
                }`}
              >
                {organizerPreview ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                <span>Preview Unlocked: {organizerPreview ? "ON" : "OFF"}</span>
              </button>
            )}

            {/* Inbox Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={handleToggleInbox}
                aria-label="Open Inbox"
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#374151] transition hover:bg-[#F3F4F6]"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
                )}
              </button>

              {inboxOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setInboxOpen(false)}
                  />
                  <div className="absolute right-0 top-11 z-40 w-[300px] overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.12)] sm:w-[330px]">
                    <div className="border-b border-[#F1F1F1] px-4 py-3">
                      <p className="text-[14px] font-semibold text-[#111111]">Inbox</p>
                    </div>

                    {inbox.length === 0 ? (
                      <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F4F6] text-[#9CA3AF]">
                          <Bell className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-[13.5px] font-medium text-[#6B7280]">
                          No messages yet
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-80 divide-y divide-[#F3F4F6] overflow-y-auto">
                        {inbox.map((msg) => (
                          <div key={msg.id} className="px-4 py-3 text-left">
                            <p className="text-[13px] font-semibold text-[#111111]">
                              {msg.title}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6B7280]">{msg.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {showMyProgressPill &&
              (onOpenMyProgress ? (
                <button
                  type="button"
                  onClick={onOpenMyProgress}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-[#F9FAFB]"
                >
                  <BarChart2 className="h-3.5 w-3.5 text-[#16A34A]" />
                  <span>My Progress</span>
                </button>
              ) : (
                <Link
                  href={`/challenge/portal/${PROJECT_31_CONFIG.slug}`}
                  className="hidden items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#111111] transition hover:bg-[#F9FAFB] sm:inline-flex"
                >
                  My Progress
                </Link>
              ))}

            {/* User Avatar Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((v) => !v);
                    setInboxOpen(false);
                  }}
                  aria-label="User menu"
                  className="flex items-center rounded-full p-0.5 transition hover:ring-2 hover:ring-[#E5E7EB]"
                >
                  <ParticipantAvatar name={user.name} color={user.avatarColor} size="sm" />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-11 z-40 w-60 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
                      <div className="border-b border-[#F3F4F6] px-3 py-2.5">
                        <p className="truncate text-[13.5px] font-semibold text-[#111111]">
                          {user.name}
                        </p>
                        <p className="truncate text-[12px] text-[#6B7280]">{user.email}</p>
                      </div>

                      <button
                        type="button"
                        onClick={openProfileModal}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#374151] transition hover:bg-[#F3F4F6]"
                      >
                        <Settings className="h-4 w-4 text-[#6B7280]" />
                        Profile Settings
                      </button>

                      <button
                        type="button"
                        onClick={openProfileModal}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#374151] transition hover:bg-[#F3F4F6]"
                      >
                        <KeyRound className="h-4 w-4 text-[#6B7280]" />
                        Forgot / Reset Password
                      </button>

                      {showOrganizerControl && (
                        <button
                          type="button"
                          onClick={() => {
                            onToggleOrganizerPreview?.();
                            setMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#374151] transition hover:bg-[#F3F4F6] sm:hidden"
                        >
                          <Eye className="h-4 w-4 text-[#6B7280]" />
                          Preview Unlocked: {organizerPreview ? "ON" : "OFF"}
                        </button>
                      )}

                      <div className="my-1 border-t border-[#F3F4F6]" />

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#DC2626] transition hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/challenge/auth"
                className="rounded-full bg-[#111111] px-4 py-1.5 text-[13px] font-semibold text-white transition hover:bg-[#262626]"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Profile Settings Modal */}
      {profileOpen && user && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setProfileOpen(false)}
        >
          <div
            className="w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F1F1F1] px-6 py-4">
              <div>
                <h2 className="text-[17px] font-bold text-[#111111]">Profile Settings</h2>
                <p className="text-[12.5px] text-[#6B7280]">
                  Manage your account name, email, and password
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Close profile settings"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Summary */}
              <div className="flex items-center gap-3.5 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
                <ParticipantAvatar
                  name={displayName || user.name}
                  color={user.avatarColor}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-semibold text-[#111111]">
                    {displayName || user.name}
                  </p>
                  <p className="truncate text-[12.5px] text-[#6B7280]">{user.email}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </span>
              </div>

              {/* Name & Email Form */}
              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#374151]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-[12.5px] font-medium text-[#374151]">
                      Email Address
                    </label>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Confirmed
                    </span>
                  </div>
                  <input
                    type="email"
                    readOnly
                    value={user.email}
                    className="h-10 w-full cursor-not-allowed rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 text-[13.5px] text-[#6B7280] focus:outline-none"
                  />
                </div>

                {profileError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] font-medium text-red-700">
                    {profileError}
                  </div>
                )}

                {profileMessage && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12.5px] font-medium text-emerald-700">
                    {profileMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile || !displayName.trim()}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] text-[13px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
                >
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </form>

              {/* Password Reset Section */}
              <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#111111]">
                      Password &amp; Security
                    </p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#6B7280]">
                      Forgot your password or want to change it? We&apos;ll email a reset link from SaaS Vibes to{" "}
                      <span className="font-medium text-[#111111]">{user.email}</span>.
                    </p>
                  </div>
                </div>

                {resetError && (
                  <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700">
                    {resetError}
                  </div>
                )}

                {resetMessage && (
                  <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] font-medium text-emerald-700">
                    {resetMessage}
                  </div>
                )}

                <button
                  type="button"
                  disabled={sendingReset}
                  onClick={handleSendPasswordReset}
                  className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white text-[12.5px] font-semibold text-[#111111] transition hover:bg-[#F3F4F6] disabled:opacity-60"
                >
                  {sendingReset ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="h-3.5 w-3.5" />
                  )}
                  Send Password Reset Link
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#F1F1F1] bg-[#FAFAFA] px-6 py-3.5">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] font-semibold text-[#DC2626] transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>

              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-1.5 text-[13px] font-semibold text-[#111111] transition hover:bg-[#F3F4F6]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
