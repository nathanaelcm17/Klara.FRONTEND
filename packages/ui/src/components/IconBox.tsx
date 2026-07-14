// Componente AkiDoc-style: caja cuadrada con fondo de color + ícono
import { cn } from '../utils/cn';

type IconBoxColor = 'blue' | 'green' | 'purple' | 'orange' | 'cyan' | 'red';

const COLOR_MAP: Record<IconBoxColor, string> = {
  blue: 'bg-primary-bg text-primary',
  green: 'bg-green-50 text-green-600',
  purple: 'bg-purple-50 text-purple-600',
  orange: 'bg-orange-50 text-orange-600',
  cyan: 'bg-cyan-50 text-cyan-600',
  red: 'bg-red-50 text-red-600',
};

const SIZE_MAP = { sm: 'w-8 h-8 rounded-lg', md: 'w-10 h-10 rounded-box', lg: 'w-12 h-12 rounded-box' };

interface IconBoxProps {
  icon: React.ReactNode;
  color?: IconBoxColor;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function IconBox({ icon, color = 'blue', size = 'md', className }: IconBoxProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center flex-shrink-0',
        COLOR_MAP[color],
        SIZE_MAP[size],
        className
      )}
    >
      {icon}
    </div>
  );
}
