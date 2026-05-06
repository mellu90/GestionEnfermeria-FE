import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./Button.css";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "danger" | "ghost";
    size?: "sm" | "md" | "lg";
    loading?: boolean;
    children: ReactNode;
}

export function Button({
    variant = "primary",
    size = "md",
    loading = false,
    children,
    className = "",
    disabled,
    ...rest
}: ButtonProps) {
    return (
        <button
            className={`btn btn--${variant} ${size !== "md" ? `btn--${size}` : ""} ${className}`}
            disabled={disabled || loading}
            {...rest}
        >
            {loading && <span className="btn__spinner" />}
            {children}
        </button>
    );
}
