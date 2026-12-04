/**
 * Ustawienia paginacji wiersza tabeli — odpowiedniki opcji Worda „Zezwalaj na dzielenie wierszy
 * między strony" (`w:cantSplit` → `data-cant-split` / `data-cant-split-eff`) oraz „Powtórz jako
 * wiersz nagłówka" (`w:tblHeader` → `data-tbl-header`). Paginator edytora i writer DOCX czytają
 * wyłącznie te atrybuty, więc przełączniki zmieniają tylko je.
 *
 * Tabela podzielona między strony to kilka prezentacyjnych fragmentów `<table>` o wspólnym
 * `data-split-table-id`; wiersz przecięty granicą strony to kilka `<tr>` o wspólnym
 * `data-split-row-id`; kopie nagłówka na kolejnych stronach niosą `data-repeated-header`.
 * Funkcje operują na wierszach LOGICZNYCH — atrybut trafia na wszystkie fragmenty wiersza.
 */

export interface TableRowPaginationState {
  /** Wiersz może być dzielony między strony (brak zakazu `cantSplit`, także odziedziczonego). */
  allowBreak: boolean;
  /** Wiersz jest powtarzany jako nagłówek na kolejnych stronach. */
  repeatHeader: boolean;
}

/** Fragmenty logicznej tabeli w kolejności dokumentu (sama tabela, gdy nie jest podzielona). */
function tableFragments(table: HTMLTableElement): HTMLTableElement[] {
  const id = table.getAttribute('data-split-table-id');
  if (!id) return [table];
  const all = Array.from(table.ownerDocument.querySelectorAll<HTMLTableElement>('table[data-split-table-id]'))
    .filter(t => t.getAttribute('data-split-table-id') === id);
  return all.includes(table) ? all : [table];
}

/**
 * Wiersze logiczne tabeli: każdy element to wszystkie `<tr>` jednego wiersza źródłowego
 * (fragmenty po cięciu), bez prezentacyjnych kopii nagłówka.
 */
function logicalRows(table: HTMLTableElement): HTMLTableRowElement[][] {
  const out: HTMLTableRowElement[][] = [];
  const bySplitId = new Map<string, HTMLTableRowElement[]>();
  for (const t of tableFragments(table)) {
    for (const tr of Array.from(t.rows)) {
      if (tr.hasAttribute('data-repeated-header')) continue;
      const splitId = tr.getAttribute('data-split-row-id');
      const group = splitId ? bySplitId.get(splitId) : undefined;
      if (group) {
        group.push(tr);
        continue;
      }
      const fresh = [tr];
      if (splitId) bySplitId.set(splitId, fresh);
      out.push(fresh);
    }
  }
  return out;
}

/** Indeks wiersza logicznego dla `row`; kopia nagłówka wskazuje swój wiersz źródłowy. */
function logicalIndexOf(rows: HTMLTableRowElement[][], row: HTMLTableRowElement): number {
  if (row.hasAttribute('data-repeated-header')) {
    const table = row.closest('table');
    const copies = table
      ? Array.from(table.rows).filter(r => r.hasAttribute('data-repeated-header'))
      : [];
    const k = copies.indexOf(row);
    return k >= 0 && k < rows.length ? k : -1;
  }
  return rows.findIndex(group => group.includes(row));
}

function resolve(row: HTMLTableRowElement): { rows: HTMLTableRowElement[][]; index: number } | null {
  const table = row.closest('table') as HTMLTableElement | null;
  if (!table) return null;
  const rows = logicalRows(table);
  const index = logicalIndexOf(rows, row);
  return index < 0 ? null : { rows, index };
}

/** Stan obu ustawień dla wiersza zawierającego karetkę (null = wiersz poza tabelą). */
export function getTableRowPaginationState(row: HTMLTableRowElement | null): TableRowPaginationState | null {
  const ctx = row ? resolve(row) : null;
  if (!ctx) return null;
  const source = ctx.rows[ctx.index][0];
  return {
    allowBreak: source.getAttribute('data-cant-split') !== '1'
      && source.getAttribute('data-cant-split-eff') !== '1',
    repeatHeader: source.getAttribute('data-tbl-header') === '1',
  };
}

/**
 * Zezwolenie / zakaz dzielenia wiersza między strony. Zezwolenie zapisujemy JAWNIE
 * (`data-cant-split="0"` → `<w:cantSplit w:val="0"/>`): samo usunięcie atrybutu przywracałoby
 * zakaz odziedziczony ze stylu tabeli po ponownym otwarciu pliku.
 */
export function setTableRowAllowBreak(row: HTMLTableRowElement, allow: boolean): boolean {
  const ctx = resolve(row);
  if (!ctx) return false;
  for (const tr of ctx.rows[ctx.index]) {
    tr.removeAttribute('data-cant-split-eff');
    tr.setAttribute('data-cant-split', allow ? '0' : '1');
  }
  return true;
}

/**
 * Powtarzanie wiersza jako nagłówka. Word powtarza wyłącznie CIĄGŁY blok wierszy od pierwszego
 * wiersza tabeli (ECMA-376 §17.4.49), więc włączenie obejmuje wiersze od pierwszego do
 * wskazanego, a wyłączenie — wskazany i wszystkie poniżej.
 */
export function setTableRowRepeatHeader(row: HTMLTableRowElement, repeat: boolean): boolean {
  const ctx = resolve(row);
  if (!ctx) return false;
  ctx.rows.forEach((group, i) => {
    if (repeat ? i > ctx.index : i < ctx.index) return;
    for (const tr of group) {
      if (repeat) tr.setAttribute('data-tbl-header', '1');
      else tr.removeAttribute('data-tbl-header');
    }
  });
  return true;
}
