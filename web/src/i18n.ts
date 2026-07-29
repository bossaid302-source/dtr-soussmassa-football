import { getRequestConfig } from 'next-intl/server';

export const locales = ['ar', 'fr'] as const;
export const defaultLocale = 'ar' as const;

export default getRequestConfig(async ({ locale }) => {
  const resolved = locales.includes(locale as (typeof locales)[number]) ? locale : defaultLocale;
  return {
    messages: (await import(`./messages/${resolved}.json`)).default,
  };
});
