import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

export const MIME_PDF = 'application/pdf';
export const MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export const MIME_DOC = 'application/msword';

/** Klucz w `history.state`, pod którym edytor znajdzie nazwę pliku wczytanego z dysku. */
export const OPENED_FILE_NAME_STATE_KEY = 'openedFileName';

export interface EditableNavigationOptions {
  /** Nazwa pliku wczytanego z dysku użytkownika — edytor ogłosi „Otwarto dokument: <nazwa>". */
  openedFileName?: string;
}

/**
 * Centralny serwis nawigacji dokumentów.
 * Na podstawie mimeType decyduje czy otworzyć edytor Word czy podgląd PDF.
 */
@Injectable({ providedIn: 'root' })
export class DocumentNavigationService {
  private router = inject(Router);

  navigateToDocument(masterId: string, mimeType: string): void {
    this.router.navigateByUrl(this.documentUrl(masterId, mimeType));
  }

  /**
   * URL dokumentu w trybie podglądu (ten sam wybór viewer/editor co `navigateToDocument`),
   * gotowy dla `window.open` / `location.href` — np. otwarcie podglądu PDF w nowym oknie.
   */
  documentUrl(masterId: string, mimeType: string): string {
    const path = this.isPdf(mimeType) ? '/viewer' : '/editor';
    return this.router.serializeUrl(this.router.createUrlTree([path], { queryParams: { masterId } }));
  }

  /**
   * Otwiera dokument Word w trybie EDYCJI (masterId + versionId wersji edytowalnej v2).
   * Używane przy ręcznym wczytaniu/utworzeniu dokumentu przez użytkownika — wtedy
   * intencją jest edycja, nie podgląd.
   */
  navigateToEditableDocument(masterId: string, versionId: string, options?: EditableNavigationOptions): void {
    // Nazwa pliku z dysku jedzie w STANIE nawigacji (nie w URL): edytor pokaże „Otwarto dokument: …"
    // raz, po tym wejściu — odświeżenie strony ani link z aplikacji zewnętrznej nie toastują.
    const state = options?.openedFileName ? { [OPENED_FILE_NAME_STATE_KEY]: options.openedFileName } : undefined;
    this.router.navigate(['/editor'], { queryParams: { masterId, versionId }, state });
  }

  isPdf(mimeType: string): boolean {
    return mimeType === MIME_PDF || mimeType.toLowerCase().includes('pdf');
  }

  isWordDocument(mimeType: string): boolean {
    return mimeType === MIME_DOCX || mimeType === MIME_DOC;
  }
}
