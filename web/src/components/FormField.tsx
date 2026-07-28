'use client';

import React from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
  as?: 'input' | 'select' | 'textarea';
  options?: { value: string; label: string }[];
  type?: string;
  name?: string;
  value?: any;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  onChange?: (name: string, value: string) => void;
  onBlur?: any;
}

function normalizeOnChange(name: string | undefined, onChange: any) {
  if (!onChange) return undefined;
  return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    onChange(name ?? e.target.name, e.target.value);
  };
}

export function FormField({ label, error, as = 'input', options, className = '', name, onChange, ...rest }: FormFieldProps) {
  const baseClasses = `w-full rounded-xl border bg-white/80 px-4 py-2.5 text-sm text-dark-700 placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all ${
    error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200'
  } ${className}`;

  const handler = normalizeOnChange(name, onChange);

  const sharedProps = {
    name,
    value: rest.value,
    onChange: handler,
    disabled: rest.disabled,
  };

  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-sm font-medium text-dark-600">{label}</label>
      {as === 'select' ? (
        <select {...sharedProps} className={baseClasses}>
          <option value="">—</option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea {...sharedProps} placeholder={rest.placeholder} className={`${baseClasses} min-h-[80px] resize-y`} />
      ) : (
        <input type={rest.type} {...sharedProps} placeholder={rest.placeholder} required={rest.required} className={baseClasses} />
      )}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
