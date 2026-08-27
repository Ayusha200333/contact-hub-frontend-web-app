import { UserRoundPlus } from 'lucide-react';

interface ContactEmptyStateProps {
  onAddContact: () => void;
}

export default function ContactEmptyState({ onAddContact }: ContactEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center fade-in">
      {/* Illustrated icon */}
      <div
        className="w-28 h-28 rounded-full flex items-center justify-center mb-8"
        style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))',
          border: '2px dashed rgba(99,102,241,0.3)',
        }}
      >
        {/* Layered icons to suggest "people" */}
        <div className="relative">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(99,102,241,0.15)' }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
            >
              {/* Person silhouette */}
              <circle cx="20" cy="13" r="6" fill="rgba(99,102,241,0.6)" />
              <path
                d="M6 34c0-7.732 6.268-14 14-14s14 6.268 14 14"
                stroke="rgba(99,102,241,0.5)"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Plus badge */}
              <circle cx="31" cy="31" r="7" fill="var(--brand-600)" />
              <path
                d="M28 31h6M31 28v6"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <h2
        className="text-2xl font-bold mb-3"
        style={{ color: 'var(--text-primary)' }}
      >
        No contacts yet
      </h2>

      <p
        className="text-base max-w-sm mb-8 leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        Your contact list is empty. Add your first contact to get started —
        names, emails, and phone numbers all in one place.
      </p>

      <button
        onClick={onAddContact}
        id="empty-state-add-contact-btn"
        className="
          inline-flex items-center gap-2 px-6 py-3 rounded-xl
          font-semibold text-white text-sm transition-all duration-200
          hover:scale-105 active:scale-95 cursor-pointer
          focus-visible:ring-2 focus-visible:ring-offset-2
        "
        style={{
          background: 'linear-gradient(135deg, var(--brand-600), var(--brand-500))',
          boxShadow: 'var(--shadow-brand)',
        }}
      >
        <UserRoundPlus size={18} aria-hidden="true" />
        Add your first contact
      </button>
    </div>
  );
}
