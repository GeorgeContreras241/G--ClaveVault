import Link from 'next/link';
import { cn } from '@/commons/lib/ui/utils';

export const Header = ({ className }: { className?: string }) => {
  return (
    <header
      className={cn(
        'flex w-full justify-center sticky top-0 z-50 px-4 py-5.5 md:px-6 rounded-lg',
        className
      )}
      aria-label="Navegación principal"
    >
      <div className="w-full max-w-5xl flex justify-around items-center gap-4">
        <p className="font-display text-heading font-semibold leading-heading tracking-heading text-foreground justify-self-center">
          ClaveVault
        </p>
        <Link
          href="/#main-content"
          className="justify-self-end whitespace-nowrap text-meta font-medium tracking-meta uppercase text-muted-foreground transition-colors duration-300 hover:text-foreground   cursor-pointer"
          aria-label="Acerca de ClaveVault"
          title="Acerca de ClaveVault"
        >
          Acerca de
        </Link>
      </div>
    </header>
  );
};
