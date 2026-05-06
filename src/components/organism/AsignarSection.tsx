import { Edit, Trash, AlertTriangle, Clipboard } from "lucide-react";
import { useState } from "react";
import { useAsignar } from "../../hooks/useAsignar";
import type { AsignarDTO } from "../../types/Asignar";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Spinner } from "../atoms/Spinner";
import { Card } from "../molecules/Card";
import { Modal } from "../molecules/Modal";
import { SearchBar } from "../molecules/SearchBar";
import { Input } from "../atoms/Input";
import "./Section.css";

const EMPTY: AsignarDTO = { codigo_Enfermera: "", codigo_Turno: "" };

export function AsignarSection() {
    const { asignaciones, loading, error, create, update, remove } = useAsignar();
    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<AsignarDTO | null>(null);
    const [form, setForm] = useState<AsignarDTO>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
    const openEdit = (a: AsignarDTO) => { setEditing(a); setForm({ ...a }); setModalOpen(true); };
    const closeModal = () => { setModalOpen(false); setEditing(null); };

    const handleSave = async () => {
        if (!form.codigo_Enfermera || !form.codigo_Turno) return;
        setSaving(true);
        try {
            if (editing) {
                await update(editing.codigo_Enfermera, editing.codigo_Turno, form);
                showToast("Asignación actualizada ✓", "success");
            } else {
                await create(form);
                showToast("Asignación creada ✓", "success");
            }
            closeModal();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error", "error");
        } finally { setSaving(false); }
    };

    const handleDelete = async (a: AsignarDTO) => {
        if (!confirm(`¿Eliminar asignación?`)) return;
        try { await remove(a.codigo_Enfermera, a.codigo_Turno); showToast("Eliminado", "success"); }
        catch (err: unknown) { showToast(err instanceof Error ? err.message : "Error", "error"); }
    };

    const filtered = asignaciones.filter((a) =>
        `${a.codigo_Enfermera} ${a.codigo_Turno}`.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <section id="section-asignar">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Asig<span>nar</span></h1>
                    <p className="section-subtitle">{asignaciones.length} asignaciones</p>
                </div>
                <div className="section-header__right">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar..." />
                    <Button id="btn-nueva-asignacion" onClick={openCreate}>+ Nueva</Button>
                </div>
            </div>
            {error && <div className="error-banner"><AlertTriangle size={16} /> {error}</div>}
            {loading ? <Spinner /> : filtered.length === 0 ? (
                <div className="empty-state"><div className="empty-state__icon"><Clipboard size={48} /></div><p className="empty-state__text">Sin asignaciones</p></div>
            ) : (
                <div className="card-grid">
                    {filtered.map((a, i) => (
                        <Card key={`${a.codigo_Enfermera}-${a.codigo_Turno}-${i}`}
                            title={`Enfermera: ${a.codigo_Enfermera}`} subtitle={`Turno: ${a.codigo_Turno}`}
                            actions={<>
                                <IconButton variant="primary" label="Editar" onClick={() => openEdit(a)}><Edit size={16} /></IconButton>
                                <IconButton variant="danger" label="Eliminar" onClick={() => handleDelete(a)}><Trash size={16} /></IconButton>
                            </>}>
                            <div className="card__row"><span className="card__row-label">Enfermera</span><span className="card__row-value">{a.codigo_Enfermera}</span></div>
                            <div className="card__row"><span className="card__row-label">Turno</span><span className="card__row-value">{a.codigo_Turno}</span></div>
                        </Card>
                    ))}
                </div>
            )}
            <Modal open={modalOpen} title={editing ? "Editar Asignación" : "Nueva Asignación"} onClose={closeModal}
                footer={<><Button variant="secondary" onClick={closeModal}>Cancelar</Button><Button loading={saving} onClick={handleSave}>{editing ? "Guardar" : "Crear"}</Button></>}>
                <Input label="Código Enfermera" id="asig-enf" value={form.codigo_Enfermera}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Enfermera: e.target.value }))} placeholder="ENF-001" disabled={!!editing} />
                <Input label="Código Turno" id="asig-turno" value={form.codigo_Turno}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Turno: e.target.value }))} placeholder="TRN-001" disabled={!!editing} />
            </Modal>
            {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
        </section>
    );
}
