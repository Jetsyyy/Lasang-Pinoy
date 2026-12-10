import { Link } from 'react-router-dom';
import { cx } from '../../lib/content';
import { DessertPhoto } from '../immersive/DessertPhoto';

/** A polaroid held up by a strip of tape, captioned in "handwriting" (Fraunces italic). */
export function Polaroid({
  slug,
  name,
  place,
  tilt,
  className,
}: {
  slug: string;
  name: string;
  place: string;
  tilt: number;
  className?: string;
}) {
  return (
    <figure
      className={cx(
        'group relative bg-[#fbf8f1] p-3 pb-4 shadow-[0_24px_40px_-18px_rgb(0_0_0/0.55),0_2px_6px_rgb(0_0_0/0.18)] transition-transform duration-500 hover:z-10 hover:scale-[1.04] hover:rotate-0 motion-reduce:transition-none',
        className,
      )}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[-4deg] bg-mangga-200/80 shadow-sm [clip-path:polygon(3%_0,97%_4%,100%_96%,0_100%)]"
      />
      <div className="aspect-square overflow-hidden">
        <DessertPhoto slug={slug} name={name} decorative sizes="260px" />
      </div>
      <figcaption className="mt-3 px-1 text-kape">
        <Link
          to={`/recipes/${slug}`}
          className="font-script block text-2xl leading-tight after:absolute after:inset-0 after:content-['']"
        >
          {name}
        </Link>
        <span className="eyebrow mt-1 block text-[10px] text-latik-700">{place}</span>
      </figcaption>
    </figure>
  );
}
