import type { ButtonHTMLAttributes } from "react";
import "./IconButton.css";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "default" | "danger" | "primary";
    label: string;
}

export function IconButton({ variant = "default", label, className = "", children, ...rest }: IconButtonProps) {
    return (
        <button
            className={`icon-btn ${variant !== "default" ? `icon-btn--${variant}` : ""} ${className}`}
            aria-label={label}
            title={label}
            {...rest}
        >
            {children}
        </button>
    );
}
