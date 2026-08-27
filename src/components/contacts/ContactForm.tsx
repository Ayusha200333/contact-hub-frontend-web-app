import React, { useState, useCallback } from 'react';
import { X, User, Mail, Phone, Loader2 } from 'lucide-react';
import { createContact } from '../../api/contactApi';
import type {
  Contact,
  ContactFormValues,
  ContactFormErrors,
} from '../../types/contact';
import { useToast } from '../ui/Toast';

// ─── Validation helpers ──────────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s\-().]{7,20}$/;

function validate(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  // Name
  const name = values.name.trim();
  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  // Email
  const email = values.email.trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  // Contact (phone)
  const contact = values.contact.trim();
  if (!contact) {
    errors.contact = 'Phone number is required.';
  } else if (!PHONE_RE.test(contact)) {
    errors.contact = 'Please enter a valid phone number (e.g. +94 77 123 4567).';
  }

  return errors;
}

// ─── Props ───────────────────────────────────────────────────────────────────
interface ContactFormProps {
  onSuccess: (contact: Contact) => void;
  onCancel: () => void;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function ContactForm({ onSuccess, onCancel }: ContactFormProps) {
  const { showToast } = useToast();

  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    contact: '',
  });

  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ─── Field change ────────────────────────────────────────────────────────
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setValues(prev => ({ ...prev, [name]: value }));

      // Re-validate this field if already touched
      if (touched[name]) {
        setErrors(prev => {
          const next = { ...prev };
          const fieldErrors = validate({ ...values, [name]: value });
          if (fieldErrors[name as keyof ContactFormErrors]) {
            next[name as keyof ContactFormErrors] = fieldErrors[name as keyof ContactFormErrors];
          } else {
            delete next[name as keyof ContactFormErrors];
          }
          return next;
        });
      }
    },
    [touched, values],
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const { name } = e.target;
      setTouched(prev => ({ ...prev, [name]: true }));
      const fieldErrors = validate(values);
      setErrors(prev => {
        const next = { ...prev };
        if (fieldErrors[name as keyof ContactFormErrors]) {
          next[name as keyof ContactFormErrors] = fieldErrors[name as keyof ContactFormErrors];
        } else {
          delete next[name as keyof ContactFormErrors];
        }
        return next;
      });
    },
    [values],
  );

  // ─── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      // Mark all fields as touched
      setTouched({ name: true, email: true, contact: true });
      const allErrors = validate(values);
      setErrors(allErrors);

      if (Object.keys(allErrors).length > 0) return;

      setIsSubmitting(true);

      try {
        const created = await createContact({
          name: values.name.trim(),
          email: values.email.trim(),
          contact: values.contact.trim(),
        });

        showToast('success', `${created.name} has been added to your contacts!`);
        onSuccess(created);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save the contact. Please try again.';
        showToast('error', msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, showToast, onSuccess],
  );

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    /* Overlay backdrop */
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget && !isSubmitting) onCancel(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Add new contact"
    >
      {/* Modal panel */}
      <div
        className="
          w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl
          flex flex-col max-h-[95dvh] sm:max-h-[90dvh]
          slide-up overflow-hidden
        "
        style={{
          background: 'var(--surface-card)',
          border: '1px solid var(--border-medium)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              New contact
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Fill in the details below
            </p>
          </div>
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="
              w-9 h-9 rounded-full flex items-center justify-center
              transition-colors duration-150 cursor-pointer
              disabled:opacity-40 disabled:cursor-not-allowed
            "
            style={{
              background: 'var(--surface-raised)',
              color: 'var(--text-secondary)',
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <form id="add-contact-form" onSubmit={handleSubmit} noValidate>
            {/* Form fields */}
            <div className="flex flex-col gap-5">
              <FormField
                id="name"
                name="name"
                label="Full name"
                type="text"
                placeholder="e.g. John Doe"
                value={values.name}
                error={errors.name}
                icon={<User size={16} aria-hidden="true" />}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
                required
                autoComplete="name"
              />

              <FormField
                id="email"
                name="email"
                label="Email address"
                type="email"
                placeholder="e.g. john@example.com"
                value={values.email}
                error={errors.email}
                icon={<Mail size={16} aria-hidden="true" />}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
                required
                autoComplete="email"
              />

              <FormField
                id="contact"
                name="contact"
                label="Phone number"
                type="tel"
                placeholder="e.g. +94 77 123 4567"
                value={values.contact}
                error={errors.contact}
                icon={<Phone size={16} aria-hidden="true" />}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
                required
                autoComplete="tel"
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div
          className="flex items-center gap-3 px-6 py-5 shrink-0"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="
              flex-1 py-3 px-4 rounded-xl font-semibold text-sm
              transition-all duration-150 cursor-pointer
              hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed
            "
            style={{
              background: 'var(--surface-raised)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-medium)',
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            form="add-contact-form"
            disabled={isSubmitting}
            id="save-contact-btn"
            className="
              flex-[2] py-3 px-4 rounded-xl font-semibold text-sm text-white
              flex items-center justify-center gap-2
              transition-all duration-200 cursor-pointer
              hover:opacity-90 hover:shadow-lg active:scale-[0.98]
              disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100
            "
            style={{
              background: isSubmitting
                ? 'var(--brand-700)'
                : 'linear-gradient(135deg, var(--brand-600), var(--brand-500))',
              boxShadow: isSubmitting ? 'none' : 'var(--shadow-brand)',
            }}
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {isSubmitting ? 'Saving…' : 'Save contact'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Reusable FormField ──────────────────────────────────────────────────────
interface FormFieldProps {
  id: string;
  name: string;
  label: string;
  type: string;
  placeholder: string;
  value: string;
  error?: string;
  icon: React.ReactNode;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  disabled: boolean;
  required?: boolean;
  autoComplete?: string;
}

function FormField({
  id, name, label, type, placeholder, value, error,
  icon, onChange, onBlur, disabled, required, autoComplete,
}: FormFieldProps) {
  const hasError = Boolean(error);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium mb-1.5"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
        {required && (
          <span style={{ color: 'var(--error-text)' }} aria-hidden="true"> *</span>
        )}
      </label>

      <div className="relative">
        {/* Leading icon */}
        <span
          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: hasError ? 'var(--error-text)' : 'var(--text-muted)' }}
        >
          {icon}
        </span>

        <input
          id={id}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          className="
            w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none
            transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
          "
          style={{
            background: 'var(--surface-raised)',
            color: 'var(--text-primary)',
            border: `1.5px solid ${hasError ? 'var(--error-border)' : 'var(--border-subtle)'}`,
          }}
          onFocus={e => {
            if (!hasError) {
              e.currentTarget.style.borderColor = 'var(--brand-500)';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)';
            }
          }}
          onBlurCapture={e => {
            e.currentTarget.style.borderColor = hasError ? 'var(--error-border)' : 'var(--border-subtle)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>

      {hasError && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs flex items-center gap-1"
          style={{ color: 'var(--error-text)' }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
