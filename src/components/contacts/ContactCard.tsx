import { Mail, Phone } from 'lucide-react';
import type { Contact } from '../../types/contact';
import ContactAvatar from './ContactAvatar';

interface ContactCardProps {
  contact: Contact;
  imageUrl?: string;
}

export default function ContactCard({ contact, imageUrl }: ContactCardProps) {
  return (
    <article
      className="
        flex items-center gap-4 p-4 rounded-2xl
        transition-all duration-200
        hover:scale-[1.01] active:scale-[0.99]
        fade-in
      "
      style={{
        background: 'var(--surface-card)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-medium)';
        (e.currentTarget as HTMLElement).style.background = 'var(--surface-raised)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)';
        (e.currentTarget as HTMLElement).style.background = 'var(--surface-card)';
      }}
    >
      <ContactAvatar contact={contact} imageUrl={imageUrl} size="md" />

      <div className="flex-1 min-w-0">
        <h3
          className="font-semibold text-base truncate"
          style={{ color: 'var(--text-primary)' }}
        >
          {contact.name}
        </h3>

        {contact.email && (
          <div
            className="flex items-center gap-1.5 mt-0.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Mail size={13} className="shrink-0" aria-hidden="true" />
            <span className="text-sm truncate">{contact.email}</span>
          </div>
        )}

        {contact.contact && (
          <div
            className="flex items-center gap-1.5 mt-0.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Phone size={13} className="shrink-0" aria-hidden="true" />
            <span className="text-sm truncate">{contact.contact}</span>
          </div>
        )}
      </div>

      {/* ID badge — subtle, right side */}
      <span
        className="hidden sm:block text-xs px-2 py-1 rounded-lg shrink-0 font-mono"
        style={{
          color: 'var(--text-muted)',
          background: 'var(--surface-bg)',
          border: '1px solid var(--border-subtle)',
        }}
        aria-label={`Contact ID ${contact.id}`}
      >
        #{contact.id}
      </span>
    </article>
  );
}
