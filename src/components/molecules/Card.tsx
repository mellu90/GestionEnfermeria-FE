import type { ReactNode } from "react";
import "./Card.css";

interface CardProps {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
    style?: React.CSSProperties;
}

export function Card({ title, subtitle, actions, children, style }: CardProps) {
    return (
        <div className="card" style={style}>
            <div className="card__accent-line" />
            <div className="card__header">
                <div>
                    <div className="card__title">{title}</div>
                    {subtitle && <div className="card__subtitle">{subtitle}</div>}
                </div>
                {actions && <div className="card__actions">{actions}</div>}
            </div>
            <div className="card__body">{children}</div>
        </div>
    );
}
