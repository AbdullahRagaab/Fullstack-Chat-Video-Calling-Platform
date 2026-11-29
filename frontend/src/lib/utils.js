export const capitialize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

// The old random avatar service (avatar.iran.liara.run) is often down, so every avatar falls back to a generated one.
export const randomAvatarUrl = () =>
  `https://api.dicebear.com/9.x/avataaars/svg?seed=${Math.random().toString(36).slice(2, 12)}`;

export const fallbackAvatarUrl = (name = "user") =>
  `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`;
