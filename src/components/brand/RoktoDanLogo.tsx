import { cn } from '@/lib/utils';

interface Props {
  className?: string;
  showWordmark?: boolean;
  variant?: 'default' | 'light';
}

/**
 * RoktoDan interim logo: blood-drop silhouette with medical-cross cutout.
 * Official logo asset was not supplied in-repo; this reusable SVG follows the
 * documented direction (Blood Red #B42332 on transparent) and must be replaced
 * when the official asset is provided. Never use emoji or the reference image.
 */
export default function RoktoDanLogo({ className, showWordmark = true, variant = 'default' }: Props) {
  const textColor = variant === 'light' ? 'text-white' : 'text-charcoal';
  return (
    <span className={cn('inline-flex items-center gap-2', className)} aria-label="RoktoDan">
      <svg width="36" height="36" viewBox="0 0 48 48" fill="none" role="img" aria-hidden="true" className="shrink-0">
        <path d="M24 4C24 4 10 20.5 10 29.5C10 37.5 16.3 44 24 44C31.7 44 38 37.5 38 29.5C38 20.5 24 4 24 4Z" fill="#B42332" />
        <path d="M21.8 18.2h4.4v4.4h4.4v4.4h-4.4v4.4h-4.4v-4.4h-4.4v-4.4h4.4v-4.4Z" fill="#FFFFFF" />
      </svg>
      {showWordmark && (
        <span className="leading-tight">
          <span className={cn('block text-lg font-bold tracking-tight font-inter', textColor)}>
            Rokto<span className="text-bloodRed">Dan</span>
          </span>
          <span className={cn('block text-[11px] font-medium', variant === 'light' ? 'text-white/80' : 'text-charcoal/70')}>
            রক্তদান
          </span>
        </span>
      )}
    </span>
  );
}
