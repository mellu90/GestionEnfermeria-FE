import type { RecetaGetDTO, DetalleRecetaDTO, PosologiaDTO } from "../types/RecetaGetDTO";

function str(v: unknown): string {
    return v == null ? "" : String(v);
}

/** Mapeo camelCase / PascalCase del backend a RecetaGetDTO. */
export function normalizeRecetasResponse(data: unknown): RecetaGetDTO[] {
    if (!Array.isArray(data)) return [];
    return data.map((item: any): RecetaGetDTO => {
        const detallesRaw = Array.isArray(item.detalles ?? item.Detalles) ? (item.detalles ?? item.Detalles) : [];
        const detalles: DetalleRecetaDTO[] = detallesRaw.map((d: any) => ({
            medicamentoCodigo: str(d.medicamentoCodigo ?? d.MedicamentoCodigo),
            medicamentoNombre: str(d.medicamentoNombre ?? d.MedicamentoNombre),
            cantidadSolicitada: Number(d.cantidadSolicitada ?? d.CantidadSolicitada) || 0,
            estado: str(d.estado ?? d.Estado),
            posologia: {
                dosis: str(d.posologia?.dosis ?? d.Posologia?.Dosis),
                viaAdministracion: str(d.posologia?.viaAdministracion ?? d.Posologia?.ViaAdministracion),
                frecuencia: str(d.posologia?.frecuencia ?? d.Posologia?.Frecuencia),
                duracion: str(d.posologia?.duracion ?? d.Posologia?.Duracion),
                indicacionesAdicionales: str(d.posologia?.indicacionesAdicionales ?? d.Posologia?.IndicacionesAdicionales)
            }
        }));

        return {
            codigo: str(item.codigo ?? item.Codigo ?? item.codigo_Receta ?? item.Codigo_Receta),
            pacienteCodigo: str(item.pacienteCodigo ?? item.PacienteCodigo),
            pacienteNombre: str(item.pacienteNombre ?? item.PacienteNombre),
            medicoCodigo: str(item.medicoCodigo ?? item.MedicoCodigo),
            medicoNombre: str(item.medicoNombre ?? item.MedicoNombre),
            fechaSolicitada: str(item.fechaSolicitada ?? item.FechaSolicitada),
            estado: str(item.estado ?? item.Estado),
            detalles: detalles
        };
    }).filter((r) => r.codigo.trim() !== "");
}
