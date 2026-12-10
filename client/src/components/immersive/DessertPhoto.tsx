import { useTranslation } from 'react-i18next';
import { photoFor } from '../../features/photos/photos';
import { cx } from '../../lib/content';

/**
 * A real photograph of the dessert (free-licensed, from Wikimedia Commons, stored in
 * /public/photos). Desserts without a photo yet get a typographic panel instead of a drawing.
 */
export function DessertPhoto({
  slug,
  name,
  className,
  sizes = '(min-width: 1024px) 33vw, 100vw',
  priority = false,
  decorative = false,
}: {
  slug: string;
  name: string;
  className?: string;
  sizes?: string;
  /** Above-the-fold hero image: load eagerly with high priority. */
  priority?: boolean;
  /** When the name is already next to it (cards), hide it from screen readers. */
  decorative?: boolean;
}) {
  const { t } = useTranslation();
  const photo = photoFor(slug);
  if (!photo) {
    return (
      <div
        role={decorative ? undefined : 'img'}
        aria-hidden={decorative || undefined}
        aria-label={decorative ? undefined : t('photo.missing', { name })}
        className={cx(
          'grain bg-gabi-glow flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-capiz',
          className,
        )}
      >
        <span className="font-script text-[clamp(1.6rem,4vw,2.6rem)] leading-none">{name}</span>
        <span className="eyebrow text-[0.65rem] text-capiz/70">{t('photo.soon')}</span>
      </div>
    );
  }
  return (
    <img
      src={photo.src}
      srcSet={`${photo.srcSmall} 640w, ${photo.src} 1280w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={decorative ? '' : t('photo.alt', { name })}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={cx('size-full object-cover', className)}
      style={{ objectPosition: photo.focus ?? '50% 50%' }}
    />
  );
}
