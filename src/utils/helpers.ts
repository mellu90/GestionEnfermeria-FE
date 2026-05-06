export function generateNextId(items: any[], idKey: string, prefix: string): string {
    if (!items || items.length === 0) return `${prefix}001`;
    
    let max = 0;
    for (const item of items) {
        const id = item[idKey] as string;
        if (id && id.startsWith(prefix)) {
            const num = parseInt(id.replace(prefix, ""), 10);
            if (!isNaN(num) && num > max) {
                max = num;
            }
        }
    }
    
    return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

// Convert "HH:MM" to minutes from midnight
export function timeToMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return (h * 60) + m;
}

// Check if two time ranges overlap
// [start1, end1] and [start2, end2]
export function isOverlapping(start1: string, end1: string, start2: string, end2: string): boolean {
    const s1 = timeToMinutes(start1);
    const e1 = timeToMinutes(end1);
    const s2 = timeToMinutes(start2);
    const e2 = timeToMinutes(end2);
    
    // Si un turno termina a la misma hora que otro empieza, no se solapan.
    // Por eso usamos < y > en lugar de <= y >=
    return s1 < e2 && s2 < e1;
}
