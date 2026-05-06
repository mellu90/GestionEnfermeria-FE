/** Respuesta de GET Consultas/CargaLabora (el BE puede usar `codigo` o `codigo_Enfermera`) */
export interface CargaLaboralDTO {
    codigo_Enfermera?: string;
    codigo?: string;
    cantidadTareas?: number;
    enfermera?: string;
    tareasAsignadas?: number;
    cantidad?: number;
}
