import { imageUrl } from '@/lib/images';
import { Icon } from './icon';

type Props = { path?: string; alt: string; sizes: string; className?: string; priority?: boolean };

/** A shop photo in the right size for the screen, or a quiet placeholder. */
export function Photo({ path, alt, sizes, className, priority }: Props) {
  if (!path) return <span className="qp-noimg"><Icon name="drop" size={36} /></span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- both sizes are made at upload, so no paid image resizing is needed
    <img
      className={className} src={imageUrl(path, 600)} srcSet={`${imageUrl(path, 600)} 600w, ${imageUrl(path, 1400)} 1400w`}
      sizes={sizes} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async"
    />
  );
}
