import { cn } from '../utils/cn';

type AvatarSize = 'sm' | 'md' | 'lg';

const SIZE_MAP: Record<AvatarSize, string> = {
  sm: 'w-7 h-7 text-caption',
  md: 'w-9 h-9 text-label',
  lg: 'w-12 h-12 text-subhead',
};

interface AvatarProps {
  name: string;
  imageUrl?: string;
  size?: AvatarSize;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map(p => p[0]?.toUpperCase() ?? '');
  return initials.join('');
}

export function Avatar({ name, imageUrl, size = 'md', className }: AvatarProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={cn('rounded-full object-cover flex-shrink-0', SIZE_MAP[size], className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center flex-shrink-0 rounded-full bg-primary-bg text-primary font-semibold',
        SIZE_MAP[size],
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
