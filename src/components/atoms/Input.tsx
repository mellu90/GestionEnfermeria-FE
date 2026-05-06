import type { InputHTMLAttributes } from "react";
import "./Input.css";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export function Input({ label, error, className = "", id, ...rest }: InputProps) {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
        <div className={`input-wrapper ${className}`}>
            {label && (
                <label className="input-label" htmlFor={inputId}>
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={`input-field ${error ? "input-field--error" : ""}`}
                {...rest}
            />
            {error && <span className="input-error-msg">{error}</span>}
        </div>
    );
}
