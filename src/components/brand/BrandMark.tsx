import { getBrandKit } from '@/lib/brand-kit';
import { Wordmark } from './Mark';

const Logo = ({ src }: { src: string }) => (
  <img src={src} alt="YOM" className="brand-lockup block h-8 w-auto max-w-[11rem] object-contain" decoding="async" />
);

/**
 * Brand-kit logo first, the drawn lockup as fallback. The header and footer
 * follow the colour scheme, so each scheme uses its own logo: on dark ground
 * only the kit's dark-background logo, else the drawn lockup (it takes the text
 * colour and always reads).
 */
export async function BrandMark() {
  const { logo } = await getBrandKit();
  if (!logo.light && !logo.dark) return <Wordmark />;
  return (
    <>
      <span className="on-light-scheme">{logo.light ? <Logo src={logo.light} /> : <Wordmark />}</span>
      <span className="on-dark-scheme">{logo.dark ? <Logo src={logo.dark} /> : <Wordmark />}</span>
    </>
  );
}
