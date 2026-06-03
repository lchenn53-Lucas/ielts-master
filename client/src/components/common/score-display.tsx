import { cn } from '@/lib/utils';

const bandColors: Record<number, string> = {
  0: 'bg-gray-300',
  1: 'bg-gray-300',
  2: 'bg-gray-400',
  3: 'bg-gray-400',
  4: 'bg-red-400',
  5: 'bg-orange-400',
  6: 'bg-yellow-400',
  7: 'bg-blue-400',
  8: 'bg-green-400',
  9: 'bg-green-500',
};

const bandLabelColors: Record<number, string> = {
  0: 'text-gray-500',
  1: 'text-gray-500',
  2: 'text-gray-600',
  3: 'text-gray-600',
  4: 'text-red-500',
  5: 'text-orange-500',
  6: 'text-yellow-600',
  7: 'text-blue-500',
  8: 'text-green-500',
  9: 'text-green-600',
};

type ScoreDisplayProps = {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
};

const sizeClasses = {
  sm: 'text-lg w-10 h-10',
  md: 'text-2xl w-16 h-16',
  lg: 'text-4xl w-24 h-24',
};

export function ScoreDisplay({ score, size = 'md', showLabel = true }: ScoreDisplayProps) {
  const rounded = Math.round(score * 2) / 2; // Round to nearest 0.5
  const band = Math.min(9, Math.max(0, Math.round(rounded)));

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          'flex items-center justify-center rounded-full font-bold',
          sizeClasses[size],
          score > 0 ? bandLabelColors[band] || 'text-gray-500' : 'text-gray-300'
        )}
        style={{
          background: score > 0
            ? `conic-gradient(${bandColors[band] || '#d1d5db'} ${(rounded / 9) * 100}%, #f3f4f6 0)`
            : '#f3f4f6',
        }}
      >
        {score > 0 ? rounded.toFixed(1) : '-'}
      </div>
      {showLabel && (
        <span className={cn('text-xs font-medium', bandLabelColors[band] || 'text-gray-500')}>
          Band {score > 0 ? rounded.toFixed(1) : '-'}
        </span>
      )}
    </div>
  );
}

export function BandIndicator({ band }: { band: number }) {
  const rounded = Math.round(band * 2) / 2;
  const color = bandLabelColors[Math.round(rounded)] || 'text-gray-500';

  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold', color, 'bg-current/10')}>
      Band {rounded.toFixed(1)}
    </span>
  );
}
