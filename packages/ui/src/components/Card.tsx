import { cn } from '../utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export function Card({ children, className, padding = true }: CardProps) {
  return (
    <div className={cn('bg-white border border-border rounded-card shadow-card', padding && 'p-5', className)}>
      {children}
    </div>
  );
}
