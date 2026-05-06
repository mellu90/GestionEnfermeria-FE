import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useRecetaGet } from "../../hooks/useRecetaGet";
import type { RecetaGetDTO } from "../../types/RecetaGetDTO";
import { Spinner } from "../atoms/Spinner";
import "./Section.css";

function etiquetaMedicamento(r: RecetaGetDTO): string {
    const medicamentos = r.detalles?.map(d => d.medicamentoNombre).join(", ") || "Sin medicamentos";
    return `${r.pacienteNombre} · ${medicamentos}`;
}

/** Solo catálogo (GET): select con medicamentos/recetas; sin llamadas POST desde la vista. */
export function RecetasSection() {
    const { recetas, loading, error, refresh } = useRecetaGet();
    const [sel, setSel] = useState<string>("");

    return (
        <section id="section-recetas">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Medicamentos / <span>Recetas</span></h1>
                    <p className="section-subtitle">Lista desde el servidor ({recetas.length} ítems)</p>
                </div>
                <div className="section-header__right">
                    <button type="button" className="btn btn--secondary" onClick={() => void refresh()} disabled={loading}>
                        Actualizar lista
                    </button>
                </div>
            </div>

            {error && (
                <div className="error-banner">
                    <AlertTriangle size={16} /> {error}. Comprueba en el backend la ruta <code style={{ wordBreak: "break-all" }}>GET …/api/Recetas</code>.
                </div>
            )}
            {loading ? (
                <Spinner />
            ) : (
                <div style={{ maxWidth: "640px", marginTop: "1rem", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <label className="input-label" htmlFor="catalogo-receta">
                        Consulta (nombre genérico, concentración y unidad de medida)
                    </label>
                    <select
                        id="catalogo-receta"
                        className="input-field"
                        value={sel}
                        onChange={(e) => setSel(e.target.value)}
                        disabled={recetas.length === 0}
                    >
                        <option value="">{recetas.length === 0 ? "— Sin datos —" : "— Elija un medicamento —"}</option>
                        {recetas.map((r) => (
                            <option key={r.codigo} value={r.codigo}>
                                {etiquetaMedicamento(r)} [código: {r.codigo}]
                            </option>
                        ))}
                    </select>
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "gray" }}>
                        El valor interno seleccionado es el <strong>código</strong> del medicamento; en el seguimiento, al guardar un
                        detalle nuevo, ese código junto al de la enfermera se envía en segundo plano mediante POST.
                    </p>
                </div>
            )}
        </section>
    );
}
