'use client';

import { NextIntlClientProvider } from 'next-intl';

export function I18nWrapper({
  children,
  messages,
  locale,
}: {
  children: React.ReactNode;
  messages: Record<string, any>;
  locale: string;
}) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Africa/Casablanca">
      {children}
    </NextIntlClientProvider>
  );
}
