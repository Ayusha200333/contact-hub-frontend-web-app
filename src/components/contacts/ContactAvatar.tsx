import type { Contact } from '../../types/contact';

interface ContactAvatarProps {
  contact: Contact;
  /** URL of the uploaded profile image (not persisted in backend — session only) */
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Generate a consistent hue from a string so each contact gets a unique color
function stringToHue(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const sizeMap = {
  sm:  { outer: 'w-10 h-10', text: 'text-sm' },
  md:  { outer: 'w-12 h-12', text: 'text-base' },
  lg:  { outer: 'w-16 h-16', text: 'text-xl' },
};

export default function ContactAvatar({ contact, imageUrl, size = 'md' }: ContactAvatarProps) {
  const { outer, text } = sizeMap[size];
  const hue = stringToHue(contact.name);

  if (imageUrl) {
    return (
      <div
        className={`${outer} rounded-full overflow-hidden shrink-0 ring-2 ring-white/10`}
        style={{ boxShadow: `0 0 0 2px hsl(${hue},60%,45%)` }}
      >
        <img
          src={imageUrl}
          alt={`${contact.name}'s profile`}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${outer} rounded-full shrink-0 flex items-center justify-center font-semibold select-none`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue},65%,40%), hsl(${(hue + 40) % 360},65%,35%))`,
        color: `hsl(${hue},90%,92%)`,
        boxShadow: `0 0 0 2px hsl(${hue},60%,30%)`,
      }}
      aria-hidden="true"
    >
      <span className={text}>{getInitials(contact.name)}</span>
    </div>
  );
}
