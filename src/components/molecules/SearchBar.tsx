import "./SearchBar.css";

interface SearchBarProps {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = "Buscar..." }: SearchBarProps) {
    return (
        <div className="search-bar">
            <input
                className="search-bar__input"
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                id="search-bar-input"
            />
            <span className="search-bar__icon">🔍</span>
        </div>
    );
}
