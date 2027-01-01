import { useEffect } from 'react';

const BASE = 'Playzet';

/** Keeps document.title in sync with the active route. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : `${BASE} — Stream Every Sport Live`;
  }, [title]);
}
