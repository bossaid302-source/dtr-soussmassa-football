import React from 'react';

const colors: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  yellow: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  gray: 'bg-gray-50 text-gray-700 ring-gray-600/10',
  purple: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  primary: 'bg-primary-50 text-primary-700 ring-primary-600/20',
};

export function Badge({
  label,
  color = 'blue',
  dot = false,
  children,
}: {
  label?: string;
  color?: string;
  dot?: boolean;
  children?: React.ReactNode;
}) {
  const style = colors[color] || colors.gray;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {label || children}
    </span>
  );
}
