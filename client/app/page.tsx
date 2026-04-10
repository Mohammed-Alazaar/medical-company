import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

export default function RootPage() {
  const headersList = headers();
  const acceptLang = headersList.get('accept-language') || '';
  const browserLang = acceptLang.slice(0, 2).toLowerCase();

  let lang = 'en';
  if (browserLang === 'de') lang = 'de';
  else if (browserLang === 'es') lang = 'es';
  else if (browserLang === 'tr') lang = 'tr';
  else if (browserLang === 'fr') lang = 'fr';

  redirect(`/${lang}`);
}
