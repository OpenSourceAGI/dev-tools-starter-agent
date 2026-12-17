import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  children: ReactNode;
}

export function Button({
  variant = "primary",
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "nb-btn",
        variant === "primary" && "nb-btn-primary bg-brand-solid",
        variant === "secondary" && "nb-btn-secondary ring-primary shadow-xs-skeuomorphic",
        variant === "danger" && "nb-btn-danger",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
