// Auteur : GUERRINF - Florian Guerrin
// Tables du plan de table.

export interface TableMariage { id: number; nom: string; capacite: number; forme: 'ronde' | 'rectangle'; x: number; y: number; rotation: number; notes: string; ordre: number }

export function useTablesMariage() {
  return useRessourceMariage<TableMariage>('tables', '/admin/tables', 'tables')
}
