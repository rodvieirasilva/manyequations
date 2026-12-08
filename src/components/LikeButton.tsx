import type { MouseEvent } from 'react';
import { Heart } from 'lucide-react';
import type { Equation } from '@/types/equation';
import { useAuth } from '@/hooks/useAuth';
import { useToggleEquationLike } from '@/hooks/useEquations';
import { useLocale } from '@/lib/i18n';
import { useToast } from './Toast';

interface LikeButtonProps {
  equation: Equation;
  size?: 'sm' | 'md';
}

export function LikeButton({ equation, size = 'sm' }: LikeButtonProps) {
  const { user, isLoggedIn } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();
  const toggleLike = useToggleEquationLike();

  const count = equation.likedBy?.length ?? 0;
  const isLiked = Boolean(isLoggedIn && user?.uid && equation.likedBy?.includes(user.uid));

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn || !user?.uid) {
      showToast(t.toastSignInToLike, 'info');
      return;
    }
    toggleLike.mutate({ id: equation.id, uid: user.uid, currentlyLiked: isLiked });
  };

  const sizeClass =
    size === 'md'
      ? 'rounded-xl border px-3 py-2 text-sm font-medium'
      : 'rounded-lg px-2 py-1 text-xs font-medium';

  const colorClass = isLiked
    ? [
        'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100',
        'dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400',
      ].join(' ')
    : [
        'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-rose-600',
        'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
        'dark:hover:bg-slate-800 dark:hover:text-rose-400',
      ].join(' ');

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isLiked}
      aria-label={isLiked ? t.unlikeEquation : t.likeEquation}
      data-testid={`like-btn-${equation.id}`}
      className={`inline-flex items-center gap-1.5 transition ${sizeClass} ${colorClass}`}
    >
      <Heart
        className={`${size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} ${isLiked ? 'fill-current' : ''}`}
      />
      <span data-testid={`like-count-${equation.id}`}>{count}</span>
    </button>
  );
}
