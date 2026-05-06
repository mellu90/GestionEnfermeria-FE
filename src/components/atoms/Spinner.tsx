import "./Spinner.css";

interface SpinnerProps {
    size?: "sm" | "md" | "lg";
}

export function Spinner({ size = "md" }: SpinnerProps) {
    return (
        <div className="spinner-container">
            <div className={`spinner ${size !== "md" ? `spinner--${size}` : ""}`} />
        </div>
    );
}
