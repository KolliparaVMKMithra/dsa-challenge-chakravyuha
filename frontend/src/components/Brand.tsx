import Image from 'next/image';

export default function Brand({ rail = false }: { rail?: boolean }) {
  return (
    <picture className="club-mark">
      {rail && <source media="(min-width:1024px)" srcSet="/brand/stacked.webp" />}
      <Image src="/brand/horizontal.webp" width={650} height={142} unoptimized
        loading="eager" alt="Chakravyuha" />
    </picture>
  );
}
