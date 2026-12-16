"use client";

import { Field, SelectInput, TextInput } from "@/components/ui/form";

export const countryCodes = [
  ["🇱🇰", "+94"],
  ["🇬🇧", "+44"],
  ["🇩🇪", "+49"],
  ["🇷🇺", "+7"],
  ["🇫🇷", "+33"],
  ["🇨🇳", "+86"],
  ["🇳🇱", "+31"],
  ["🇮🇳", "+91"],
  ["🇦🇺", "+61"],
  ["🇺🇸", "+1"],
] as const;

/** WhatsApp number: country code select (+94 by default) and the number. */
export function PhoneField({
  label,
  countryLabel,
  error,
  code,
  onCode,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  countryLabel: string;
  error?: string;
  code: string;
  onCode: (code: string) => void;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label} error={error}>
      {(p) => (
        <div className="grid grid-cols-[128px_minmax(0,1fr)] gap-2.5">
          <SelectInput aria-label={countryLabel} value={code} onChange={(e) => onCode(e.target.value)}>
            {countryCodes.map(([flag, c]) => (
              <option key={c} value={c}>
                {flag} {c}
              </option>
            ))}
          </SelectInput>
          <TextInput
            {...p}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            enterKeyHint="next"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
        </div>
      )}
    </Field>
  );
}
