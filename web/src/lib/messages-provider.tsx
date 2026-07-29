'use client';

import { createContext, useContext } from 'react';

const MessagesContext = createContext<Record<string, any> | null>(null);

export function MessagesProvider({
  messages,
  children,
}: {
  messages: Record<string, any>;
  children: React.ReactNode;
}) {
  return <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>;
}

export function useMessages() {
  return useContext(MessagesContext);
}
