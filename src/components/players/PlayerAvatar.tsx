import { useState } from 'react';
import { displayPhotoUrl, initialsFor } from '../../domain/cricket/photos';

interface PlayerAvatarProps {
  name: string;
  photoUrl: string | null;
  size?: 'card' | 'large';
}

/**
 * Photo when one is available and loads; otherwise the player's initials. The image is decorative
 * because the name is always shown beside it.
 */
export function PlayerAvatar({ name, photoUrl, size = 'card' }: PlayerAvatarProps) {
  const src = displayPhotoUrl(photoUrl);
  // Keyed on the URL, so a new player gets a fresh attempt to load their photo.
  return <AvatarImage key={src ?? 'none'} name={name} src={src} size={size} />;
}

function AvatarImage({ name, src, size }: { name: string; src: string | null; size: 'card' | 'large' }) {
  const [failed, setFailed] = useState(false);
  const className = `player-avatar player-avatar-${size}`;
  if (!src || failed) {
    return (
      <span className={`${className} player-avatar-initials`} aria-hidden="true">
        {initialsFor(name)}
      </span>
    );
  }
  return (
    <img
      className={`${className} player-avatar-img`}
      src={src}
      alt=""
      width={size === 'large' ? 96 : 56}
      height={size === 'large' ? 96 : 56}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
