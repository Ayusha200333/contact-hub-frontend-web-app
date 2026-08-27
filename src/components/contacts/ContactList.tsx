import type { Contact } from '../../types/contact';
import ContactCard from './ContactCard';

interface ContactListProps {
  contacts: Contact[];
}

export default function ContactList({ contacts }: ContactListProps) {
  return (
    <section aria-label="Contact list" className="flex flex-col gap-3">
      {contacts.map(contact => (
        <ContactCard
          key={contact.id}
          contact={contact}
        />
      ))}
    </section>
  );
}
