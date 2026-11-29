import { fallbackAvatarUrl } from "../lib/utils";

// <img> that switches to a generated avatar when the stored picture fails to load.
const Avatar = ({ src, name, alt, className = "" }) => (
  <img
    src={src || fallbackAvatarUrl(name)}
    alt={alt ?? name ?? "Avatar"}
    className={className}
    referrerPolicy="no-referrer"
    onError={(e) => {
      const fallback = fallbackAvatarUrl(name);
      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
    }}
  />
);

export default Avatar;
