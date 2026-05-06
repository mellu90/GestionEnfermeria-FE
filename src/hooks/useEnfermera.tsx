import { useEffect, useState, useCallback } from "react";
import type { EnfermeraDTO } from "../types/Enfermera";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

const BASE_URL = `${API_BASE}/api/Enfermeras`;

export function useEnfermeras() {
    const [enfermeras, setEnfermeras] = useState<EnfermeraDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(() => {
        setLoading(true);
        setError(null);
        fetch(BASE_URL)
            .then(async (res) => {
                if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
                const data = await res.json();
                setEnfermeras(data);
            })
            .catch((err) => setError(err.message ?? "Error al cargar enfermeras"))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const create = async (item: EnfermeraDTO) => {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const update = async (id: string, item: EnfermeraDTO) => {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const remove = async (id: string) => {
        const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    return { enfermeras, loading, error, create, update, remove, refresh: fetchAll };
}
