type AccountFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  /** Tahrirlab bo'lmaydigan maydon (masalan email) */
  readOnly?: boolean;
  hint?: string;
};

/**
 * Hisob sahifalaridagi forma maydoni.
 *
 * Checkout'dagi `Field` dan alohida: u `FieldBindings` ga bog'langan va
 * "yashil check" kabi checkout'ga xos holatlarni biladi. Bu yerdagi forma
 * ancha sodda.
 */
export default function AccountField({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
  readOnly,
  hint,
}: AccountFieldProps) {
  const border = error ? "border-red-600" : "border-black/15 focus-within:border-black";

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-black">
        {label}
      </label>

      <div className={`rounded-sm border px-4 ${readOnly ? "bg-black/[0.03]" : "bg-white"} ${border}`}>
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          readOnly={readOnly}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className="w-full bg-transparent py-3 text-sm text-black outline-none placeholder:text-[#9a9a92] read-only:text-[#6b6b63]"
        />
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[#9a9a92]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
