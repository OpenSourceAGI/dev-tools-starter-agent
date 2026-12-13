import {
  cloneElement,
  isValidElement,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "../../utils/cn";

export function Input({
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("nb-input", className)} {...rest} />;
}

export function Textarea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("nb-textarea", className)} {...rest} />;
}

export function Select({
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn("nb-select", className)} {...rest}>
      {children}
    </select>
  );
}

export function Field({
  label,
  children,
  hint,
  htmlFor,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  htmlFor?: string;
}) {
  const id =
    htmlFor ?? `nb-field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  const child =
    isValidElement(children) && !(children.props as { id?: string }).id
      ? cloneElement(children as ReactElement<{ id?: string }>, { id })
      : children;

  return (
    <div className="nb-field">
      <label className="nb-label text-secondary" htmlFor={id}>
        {label}
      </label>
      {child}
      {hint ? (
        <p className="text-xs text-quaternary" style={{ marginTop: 6 }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
