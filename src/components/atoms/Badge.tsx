import type { ReactNode } from "react";
import "./Badge.css";

interface BadgeProps {
    variant?: "success" | "warning" | "danger" | "info" | "neutral";
    children: ReactNode;
}

export function Badge({ variant = "info", children }: BadgeProps) {
    return <span className={`badge badge--${variant}`}>{children}</span>;
}
