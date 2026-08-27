import { useState, useEffect, useCallback } from 'react';
import { UserRoundPlus, RefreshCw, WifiOff, Users, Images } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getContacts } from '../api/contactApi';
import type { Contact } from '../types/contact';
import ContactList from '../components/contacts/ContactList';
import ContactListSkeleton from '../components/contacts/ContactListSkeleton';
import ContactEmptyState from '../components/contacts/ContactEmptyState';
import ContactForm from '../components/contacts/ContactForm';

// ─── State types ─────────────────────────────────────────────────────────────
type LoadState = 'idle' | 'loading' | 'success' | 'error';

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // ─── Load contacts ─────────────────────────────────────────────────────
  const loadContacts = useCallback(async () => {
    setLoadState('loading');
    setErrorMessage('');
    try {
      const data = await getContacts();
      setContacts(data);
      setLoadState('success');
    } catch (err) {
      const msg = err instanceof Error
        ? err.message
        : 'Unable to load contacts. Please try again.';
      setErrorMessage(msg);
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadContacts();
  }, [loadContacts]);

  // ─── Handle new contact created ────────────────────────────────────────
  const handleContactCreated = useCallback(
    (contact: Contact) => {
      setContacts(prev => [contact, ...prev]);
      setIsFormOpen(false);
    },
    [],
  );

  // ─── Header search count label ─────────────────────────────────────────
  const contactCountLabel =
    loadState === 'success'
      ? contacts.length === 0
        ? null
        : `${contacts.length} ${contacts.length === 1 ? 'contact' : 'contacts'}`
      : null;

  return (
    <div className="min-h-dvh flex flex-col" style={{ background: 'var(--surface-bg)' }}>
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 px-4 sm:px-6 py-4"
        style={{
          background: 'rgba(15,15,19,0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--brand-600), var(--brand-500))',
                boxShadow: 'var(--shadow-brand)',
              }}
              aria-hidden="true"
            >
              <Users size={18} className="text-white" />
            </div>
            <div className="min-w-0">
              <h1
                className="text-lg font-bold leading-none"
                style={{ color: 'var(--text-primary)' }}
              >
                ContactHub
              </h1>
              {contactCountLabel && (
                <p
                  className="text-xs mt-0.5 truncate"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {contactCountLabel}
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/gallery"
              className="
                flex items-center gap-2 px-3 py-2.5 rounded-xl
                font-semibold text-sm
                transition-all duration-200 cursor-pointer
                hover:opacity-90 hover:scale-105 active:scale-95
              "
              style={{
                background: 'var(--surface-raised)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-medium)',
              }}
            >
              <Images size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Gallery</span>
            </Link>

            {/* Add button */}
            <button
            onClick={() => setIsFormOpen(true)}
            id="header-add-contact-btn"
            aria-label="Add new contact"
            className="
              flex items-center gap-2 px-4 py-2.5 rounded-xl
              font-semibold text-sm text-white shrink-0
              transition-all duration-200 cursor-pointer
              hover:opacity-90 hover:scale-105 active:scale-95
            "
            style={{
              background: 'linear-gradient(135deg, var(--brand-600), var(--brand-500))',
              boxShadow: 'var(--shadow-brand)',
            }}
          >
            <UserRoundPlus size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Add contact</span>
            <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <main className="flex-1 px-4 sm:px-6 py-6">
        <div className="max-w-2xl mx-auto">

          {/* Loading state */}
          {loadState === 'loading' && <ContactListSkeleton />}

          {/* Error state */}
          {loadState === 'error' && (
            <ErrorState message={errorMessage} onRetry={loadContacts} />
          )}

          {/* Success: empty */}
          {loadState === 'success' && contacts.length === 0 && (
            <ContactEmptyState onAddContact={() => setIsFormOpen(true)} />
          )}

          {/* Success: has contacts */}
          {loadState === 'success' && contacts.length > 0 && (
            <ContactList contacts={contacts} />
          )}
        </div>
      </main>

      {/* ── Add Contact Modal ─────────────────────────────────────────────── */}
      {isFormOpen && (
        <ContactForm
          onSuccess={handleContactCreated}
          onCancel={() => setIsFormOpen(false)}
        />
      )}
    </div>
  );
}

// ─── Error State ─────────────────────────────────────────────────────────────
function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 px-6 text-center fade-in"
    >
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
        style={{
          background: 'var(--error-bg)',
          border: '2px solid var(--error-border)',
        }}
      >
        <WifiOff size={32} style={{ color: 'var(--error-text)' }} aria-hidden="true" />
      </div>

      <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
        Unable to load contacts
      </h2>

      <p
        className="text-sm max-w-sm mb-6 leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        {message}
      </p>

      <button
        onClick={onRetry}
        id="retry-load-contacts-btn"
        className="
          flex items-center gap-2 px-5 py-2.5 rounded-xl
          font-semibold text-sm
          transition-all duration-200 cursor-pointer
          hover:scale-105 active:scale-95
        "
        style={{
          background: 'var(--surface-raised)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-medium)',
        }}
      >
        <RefreshCw size={15} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
