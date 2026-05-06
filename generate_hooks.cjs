const fs = require('fs');
const path = require('path');

const hooksDir = path.join(__dirname, 'src', 'hooks');

const entities = [
  { name: 'Campo', type: 'CampoDTO', url: 'Campos', keys: ['codigo: string'] },
  { name: 'Turno', type: 'TurnoDTO', url: 'Turnos', keys: ['codigo: string'] },
  { name: 'Seguimiento', type: 'SeguimientoDTO', url: 'Seguimientos', keys: ['codigo: string'] },
  { name: 'DetalleSeguimiento', type: 'Detalle_SeguimientoDTO', url: 'Detalle_Seguimientos', keys: ['codigo: string'], typeFile: 'Detalle_Seguimiento' },
  { name: 'TurnoCampo', type: 'Turno_CampoDTO', url: 'Turno_Campos', keys: ['turnoId: string', 'campoId: string'], typeFile: 'Turno_Campo' },
  { name: 'Asignar', type: 'AsignarDTO', url: 'Asignar', keys: ['enfId: string', 'turnoId: string'] }
];

entities.forEach(ent => {
  const typeFile = ent.typeFile || ent.name;
  const baseUrl = `https://gestionenfermeria-be-production.up.railway.app/api/${ent.url}`;
  
  // 1. Agregar
  const agregarCode = `import { useState } from "react";
import type { ${ent.type} } from "../types/${typeFile}";

export function useAgregar${ent.name}() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const agregar${ent.name} = async (item: ${ent.type}) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("${baseUrl}", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item),
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || \`\${res.status} - \${res.statusText}\`);
            }
            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error al agregar";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { agregar${ent.name}, loading, error };
}
`;
  fs.writeFileSync(path.join(hooksDir, `useAgregar${ent.name}.tsx`), agregarCode);

  // 2. Actualizar
  const actParams = ent.keys.join(', ');
  const actUrlSuffix = ent.keys.length > 1 ? `\${${ent.keys[0].split(':')[0]}}/\${${ent.keys[1].split(':')[0]}}` : `\${${ent.keys[0].split(':')[0]}}`;
  const actualizarCode = `import { useState } from "react";
import type { ${ent.type} } from "../types/${typeFile}";

export function useActualizar${ent.name}() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const actualizar${ent.name} = async (${actParams}, item: ${ent.type}) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(\`${baseUrl}/${actUrlSuffix}\`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item),
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || \`\${res.status} - \${res.statusText}\`);
            }
            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error al actualizar";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { actualizar${ent.name}, loading, error };
}
`;
  fs.writeFileSync(path.join(hooksDir, `useActualizar${ent.name}.tsx`), actualizarCode);

  // 3. Eliminar
  const eliminarCode = `import { useState } from "react";

export function useEliminar${ent.name}() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const eliminar${ent.name} = async (${actParams}) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(\`${baseUrl}/${actUrlSuffix}\`, { method: "DELETE" });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || \`\${res.status} - \${res.statusText}\`);
            }
            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error al eliminar";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { eliminar${ent.name}, loading, error };
}
`;
  fs.writeFileSync(path.join(hooksDir, `useEliminar${ent.name}.tsx`), eliminarCode);
});
