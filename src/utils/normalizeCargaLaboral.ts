import type { CargaLaboralDTO } from "../types/CargaLaboral";

function firstString(...vals: unknown[]): string | undefined {
    for (const v of vals) {
        if (typeof v === "string" && v.trim() !== "") return v.trim();
    }
    return undefined;
}

function firstNumber(...vals: unknown[]): number | undefined {
    for (const v of vals) {
        if (typeof v === "number" && !Number.isNaN(v)) return v;
    }
    return undefined;
}

/** Acepta filas camelCase/PascalCase y `codigo` vs `codigo_Enfermera`. */
export function normalizeCargaLaboralResponse(data: unknown): CargaLaboralDTO[] {
    if (!Array.isArray(data)) return [];
    return data.map((item: Record<string, unknown>) => {
        const codigoEnf =
            firstString(item.codigo_Enfermera, item.Codigo_Enfermera, item.codigo, item.Codigo) ?? "";
        const codigoOnly = firstString(item.codigo, item.Codigo);
        const cantidadTareas =
            firstNumber(item.cantidadTareas, item.CantidadTareas) ??
            undefined;
        return {
            codigo_Enfermera: codigoEnf || undefined,
            codigo: codigoOnly ?? (codigoEnf || undefined),
            enfermera: firstString(item.enfermera, item.Enfermera),
            cantidadTareas,
            tareasAsignadas: firstNumber(item.tareasAsignadas, item.TareasAsignadas),
            cantidad: firstNumber(item.cantidad, item.Cantidad),
        };
    });
}
