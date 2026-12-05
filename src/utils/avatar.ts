// Deterministic warm tints for avatars (tokens in globals.css)
// Same handle always maps to same colour
const AVATAR_COLORS = [1, 2, 3, 4, 5, 6].map((n) => ({
  bg: `var(--avatar-${n}-bg)`,
  text: `var(--avatar-${n}-ink)`,
}));

// Hash user handle to a consistent index
function hashHandle(handle: string): number {
  let hash = 0;
  for (let i = 0; i < handle.length; i++) {
    hash = (hash * 31 + handle.charCodeAt(i)) % AVATAR_COLORS.length;
  }
  return hash;
}

export function getAvatarColor(handle: string): {
  bg: string;
  text: string;
} {
  return AVATAR_COLORS[hashHandle(handle)];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    // Single name — take first two characters
    return parts[0].slice(0, 2).toUpperCase();
  }

  // First letter of first name + first letter of last name
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
