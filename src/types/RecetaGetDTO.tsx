export interface RecetaGetDTO {
    codigo: string;
    pacienteCodigo: string;
    pacienteNombre: string;
    medicoCodigo: string;
    medicoNombre: string;
    fechaSolicitada: string;
    estado: string;
    detalles: DetalleRecetaDTO[];
}

export interface DetalleRecetaDTO {
    medicamentoCodigo: string;
    medicamentoNombre: string;
    cantidadSolicitada: number;
    estado: string;
    posologia: PosologiaDTO;
}

export interface PosologiaDTO {
    dosis: string;
    viaAdministracion: string;
    frecuencia: string;
    duracion: string;
    indicacionesAdicionales: string;
}