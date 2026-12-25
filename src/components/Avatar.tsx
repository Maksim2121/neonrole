import { useState } from 'react';
import { svgAvatar } from '@/lib/avatars';

interface AvatarProps {
  url?: string | null;
  name: string;
  className?: string;
}

export function Avatar({ url, name, className = '' }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const src = !failed && url ? url : svgAvatar(name);
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
