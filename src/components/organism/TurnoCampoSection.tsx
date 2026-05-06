import { Edit, Trash, AlertTriangle, Link } from "lucide-react";
import { useState } from "react";
import { useTurnoCampos } from "../../hooks/useTurnoCampo";
import type { Turno_CampoDTO } from "../../types/Turno_Campo";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Spinner } from "../atoms/Spinner";
import { Card } from "../molecules/Card";
import { Modal } from "../molecules/Modal";
import { SearchBar } from "../molecules/SearchBar";
import { Input } from "../atoms/Input";
import "./Section.css";

const EMPTY: Turno_CampoDTO = { codigo_Turno: "", codigo_Campo: "" };

export function TurnoCampoSection() {
    const { turnoCampos, loading, error, create, update, remove } = useTurnoCampos();
    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Turno_CampoDTO | null>(null);
    const [form, setForm] = useState<Turno_CampoDTO>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
    };
    const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
    const openEdit = (tc: Turno_CampoDTO) => { setEditing(tc); setForm({ ...tc }); setModalOpen(true); };
    const closeModal = () => { setModalOpen(false); setEditing(null); };

    const handleSave = async () => {
        if (!form.codigo_Turno || !form.codigo_Campo) return;
        setSaving(true);
        try {
            if (editing) { await update(editing.codigo_Turno, editing.codigo_Campo, form); showToast("Actualizado ✓", "success"); }
            else { await create(form); showToast("Creado ✓", "success"); }
            closeModal();
        } catch (err: unknown) { showToast(err instanceof Error ? err.message : "Error", "error"); }
        finally { setSaving(false); }
    };

    const handleDelete = async (tc: Turno_CampoDTO) => {
        if (!confirm("¿Eliminar?")) return;
        try { await remove(tc.codigo_Turno, tc.codigo_Campo); showToast("Eliminado", "success"); }
        catch (err: unknown) { showToast(err instanceof Error ? err.message : "Error", "error"); }
    };

    const filtered = turnoCampos.filter((tc) =>
        `${tc.codigo_Turno} ${tc.codigo_Campo}`.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <section id="section-turno-campo">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Turno <span>Campo</span></h1>
                    <p className="section-subtitle">{turnoCampos.length} relaciones</p>
                </div>
                <div className="section-header__right">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar..." />
                    <Button id="btn-nuevo-turnocampo" onClick={openCreate}>+ Nuevo</Button>
                </div>
            </div>
            {error && <div className="error-banner"><AlertTriangle size={16} /> {error}</div>}
            {loading ? <Spinner /> : filtered.length === 0 ? (
                <div className="empty-state"><div className="empty-state__icon"><Link size={48} /></div><p className="empty-state__text">Sin relaciones</p></div>
            ) : (
                <div className="card-grid">
                    {filtered.map((tc, i) => (
                        <Card key={`${tc.codigo_Turno}-${tc.codigo_Campo}-${i}`}
                            title={`Turno: ${tc.codigo_Turno}`} subtitle={`Campo: ${tc.codigo_Campo}`}
                            actions={<>
                                <IconButton variant="primary" label="Editar" onClick={() => openEdit(tc)}><Edit size={16} /></IconButton>
                                <IconButton variant="danger" label="Eliminar" onClick={() => handleDelete(tc)}><Trash size={16} /></IconButton>
                            </>}>
                            <div className="card__row"><span className="card__row-label">Turno</span><span className="card__row-value">{tc.codigo_Turno}</span></div>
                            <div className="card__row"><span className="card__row-label">Campo</span><span className="card__row-value">{tc.codigo_Campo}</span></div>
                        </Card>
                    ))}
                </div>
            )}
            <Modal open={modalOpen} title={editing ? "Editar Turno-Campo" : "Nuevo Turno-Campo"} onClose={closeModal}
                footer={<><Button variant="secondary" onClick={closeModal}>Cancelar</Button><Button loading={saving} onClick={handleSave}>{editing ? "Guardar" : "Crear"}</Button></>}>
                <Input label="Código Turno" id="tc-turno" value={form.codigo_Turno}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Turno: e.target.value }))} placeholder="TRN-001" disabled={!!editing} />
                <Input label="Código Campo" id="tc-campo" value={form.codigo_Campo}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Campo: e.target.value }))} placeholder="CAM-001" disabled={!!editing} />
            </Modal>
            {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
        </section>
    );
}
