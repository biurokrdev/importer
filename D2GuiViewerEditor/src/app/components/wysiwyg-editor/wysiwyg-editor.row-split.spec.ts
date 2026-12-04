import { TestBed, ComponentFixture } from '@angular/core/testing';
import { WysiwygEditorComponent } from './wysiwyg-editor';

/**
 * Dzielenie WIERSZA tabeli między strony (ADR-0052) — jak Word „Zezwalaj na dzielenie wierszy
 * między strony": wiersz wyższy niż dostępna wysokość jest cięty WEWNĄTRZ (per komórka, na
 * granicach bloków / punktów listy / linii akapitu), fragmenty niosą data-split-row-id
 * (tail: data-split-row="cont"), a scalanie (zapis + pre-merge repaginacji) odtwarza jeden
 * logiczny <tr>. Pomiary layoutu są stubowane (jsdom nie liczy layoutu) przez metody
 * instancji: _measureTableRowsHeight / _measureRowLayout / _measureListItemBottoms.
 * Model pomiarowy stubów: każdy <li> i <p> ma 100 px.
 */
describe('WysiwygEditorComponent — dzielenie wiersza tabeli między strony', () => {
  let fixture: ComponentFixture<WysiwygEditorComponent>;
  let component: WysiwygEditorComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WysiwygEditorComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(WysiwygEditorComponent);
    component = fixture.componentInstance;

    const anyC = component as unknown as Record<string, unknown>;
    // Wysokość podzbioru wierszy = liczba bloków (li + p) × 100.
    anyC['_measureTableRowsHeight'] = (_t: HTMLTableElement, subset: HTMLTableRowElement[]) =>
      subset.reduce((sum, tr) => sum + tr.querySelectorAll('li, p').length * 100, 0);
    // Layout wiersza: bloki komórki układane kumulacyjnie; wysokość bloku = liczba li (lista)
    // × 100 albo 100 (akapit).
    anyC['_measureRowLayout'] = (_t: HTMLTableElement, row: HTMLTableRowElement) =>
      Array.from(row.cells).map(cell => {
        const blocks = Array.from(cell.children) as HTMLElement[];
        const tops: number[] = [];
        const bottoms: number[] = [];
        let y = 0;
        for (const b of blocks) {
          const h = (b.tagName === 'OL' || b.tagName === 'UL')
            ? b.querySelectorAll('li').length * 100
            : 100;
          tops.push(y);
          bottoms.push(y + h);
          y += h;
        }
        return { contentWidthPx: 500, blockTops: tops, blockBottoms: bottoms };
      });
    // Skumulowane dolne krawędzie punktów listy: 100, 200, 300…
    anyC['_measureListItemBottoms'] = (list: HTMLElement) =>
      Array.from(list.children).map((_li, i) => (i + 1) * 100);
  });

  function splitTable(
    table: HTMLTableElement, firstAvail: number, fullAvail: number
  ): HTMLTableElement[] {
    const measurer = document.createElement('div');
    return (component as unknown as {
      _splitTableForPagination(
        t: HTMLTableElement, f: number, a: number, m: HTMLElement, lh: number
      ): HTMLTableElement[];
    })._splitTableForPagination(table, firstAvail, fullAvail, measurer, 20);
  }

  function tableWithBigListRow(extraRowAttrs = ''): HTMLTableElement {
    const host = document.createElement('div');
    host.innerHTML =
      `<table data-no-borders="1"><colgroup><col style="width:500px"></colgroup><tbody>` +
      `<tr data-row-height-tw="13032" style="height:868px"${extraRowAttrs}>` +
      `<td style="vertical-align:top;">` +
      `<ol><li>P1</li><li>P2</li><li>P3</li><li>P4</li><li>P5</li><li>P6</li></ol>` +
      `</td></tr></tbody></table>`;
    return host.querySelector('table') as HTMLTableElement;
  }

  it('wiersz wyższy niż strona jest cięty WEWNĄTRZ: część listy zostaje w resztce strony, reszta płynie dalej', () => {
    // 6 li × 100 = 600 px; resztka bieżącej strony 250, pełna strona 350.
    const fragments = splitTable(tableWithBigListRow(), 250, 350);

    // 250 → 2 li; 350 → 3 li; 350 → 1 li.
    expect(fragments.length).toBe(3);
    const id = fragments[0].getAttribute('data-split-table-id');
    expect(id).toBeTruthy();
    fragments.forEach(f => expect(f.getAttribute('data-split-table-id')).toBe(id));
    // Kolumny (colgroup) sklonowane do każdego fragmentu.
    fragments.forEach(f => expect(f.querySelector('colgroup')).not.toBeNull());

    const trs = fragments.map(f => f.querySelector('tr') as HTMLTableRowElement);
    const rowId = trs[0].getAttribute('data-split-row-id');
    expect(rowId).toBeTruthy();
    trs.forEach(tr => expect(tr.getAttribute('data-split-row-id')).toBe(rowId));

    // Head: bez markera kontynuacji, z wysokością wiersza (round-trip w:trHeight);
    // tails: kontynuacje bez wysokości. Żaden fragment nie niesie inline height
    // (wymusiłby pełne 868px na każdym kawałku).
    expect(trs[0].hasAttribute('data-split-row')).toBe(false);
    expect(trs[0].getAttribute('data-row-height-tw')).toBe('13032');
    expect(trs[1].getAttribute('data-split-row')).toBe('cont');
    expect(trs[2].getAttribute('data-split-row')).toBe('cont');
    expect(trs[1].hasAttribute('data-row-height-tw')).toBe(false);
    trs.forEach(tr => expect(tr.style.height).toBe(''));

    // Lista pocięta między punktami z ciągłą numeracją natywnego <ol> (start).
    const liCounts = trs.map(tr => tr.querySelectorAll('li').length);
    expect(liCounts).toEqual([2, 3, 1]);
    expect(trs[1].querySelector('ol')?.getAttribute('start')).toBe('3');
    expect(trs[2].querySelector('ol')?.getAttribute('start')).toBe('6');
    // Treść kompletna, w kolejności.
    const texts = trs.flatMap(tr => Array.from(tr.querySelectorAll('li')).map(li => li.textContent));
    expect(texts).toEqual(['P1', 'P2', 'P3', 'P4', 'P5', 'P6']);
  });

  it('w:cantSplit blokuje cięcie wiersza (wiersz atomowy jak dotąd)', () => {
    const fragments = splitTable(tableWithBigListRow(' data-cant-split="1"'), 250, 350);
    expect(fragments.length).toBe(1);
    expect(fragments[0].querySelector('tr[data-split-row-id]')).toBeNull();
    expect(fragments[0].querySelectorAll('li').length).toBe(6);
  });

  it('hRule=exact blokuje cięcie wiersza (Word przycina, nie łamie)', () => {
    const fragments = splitTable(tableWithBigListRow(' data-row-hrule="exact"'), 250, 350);
    expect(fragments.length).toBe(1);
    expect(fragments[0].querySelector('tr[data-split-row-id]')).toBeNull();
  });

  it('wiersz OBJĘTY scaleniem pionowym (rowspan) jest atomowy — bez cięcia wewnątrz', () => {
    const host = document.createElement('div');
    host.innerHTML =
      `<table><tbody>` +
      `<tr><td rowspan="2"><p>A</p></td>` +
      `<td><ol><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li></ol></td></tr>` +
      `<tr><td><p>B</p></td></tr>` +
      `</tbody></table>`;
    const table = host.querySelector('table') as HTMLTableElement;

    const fragments = splitTable(table, 250, 350);
    // Oba wiersze leżą w zasięgu rowspan=2 → żaden nie jest cięty wewnątrz; wysoki wiersz
    // startujący scalenie jedzie w całości (guard anty-pętla, jak cantSplit).
    expect(fragments.every(f => f.querySelector('tr[data-split-row-id]') === null)).toBe(true);
    const allLis = fragments.flatMap(f => Array.from(f.querySelectorAll('li')));
    expect(allLis.length).toBe(6);
    // Lista wiersza startującego scalenie nie została rozerwana między fragmenty.
    const liPerFragment = fragments.map(f => f.querySelectorAll('li').length);
    expect(liPerFragment.filter(n => n > 0)).toEqual([6]);
  });

  it('rowspan w INNYCH wierszach nie blokuje cięcia wiersza nieobjętego scaleniem (RC3)', () => {
    const host = document.createElement('div');
    host.innerHTML =
      `<table><tbody>` +
      `<tr><td rowspan="2"><p>A</p></td><td><p>B</p></td></tr>` +
      `<tr><td><p>C</p></td></tr>` +
      `<tr><td><p>X</p></td>` +
      `<td><ol><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li></ol></td></tr>` +
      `</tbody></table>`;
    const table = host.querySelector('table') as HTMLTableElement;

    // Wiersze 0-1 (scalone, 200+100) mieszczą się razem w 350; wiersz 2 (700) jest
    // POZA zasięgiem rowspan → tnie się wewnątrz mimo scalenia gdzie indziej w tabeli.
    const fragments = splitTable(table, 350, 350);
    expect(fragments.length).toBe(3);
    // Fragment 0: scalone wiersze w całości, bez markerów cięcia.
    expect(fragments[0].querySelectorAll('tr').length).toBe(2);
    expect(fragments[0].querySelector('td[rowspan]')).not.toBeNull();
    expect(fragments[0].querySelector('tr[data-split-row-id]')).toBeNull();
    // Wiersz 2 pocięty wewnątrz: head (p X + 3 li) i kontynuacja (3 li).
    const headTr = fragments[1].querySelector('tr') as HTMLTableRowElement;
    const contTr = fragments[2].querySelector('tr') as HTMLTableRowElement;
    expect(headTr.getAttribute('data-split-row-id')).toBeTruthy();
    expect(contTr.getAttribute('data-split-row')).toBe('cont');
    expect(fragments[1].querySelectorAll('li').length).toBe(3);
    expect(fragments[2].querySelectorAll('li').length).toBe(3);
    const texts = [headTr, contTr].flatMap(tr =>
      Array.from(tr.querySelectorAll('li')).map(li => li.textContent));
    expect(texts).toEqual(['1', '2', '3', '4', '5', '6']);
  });

  it('tabela zagnieżdżona w komórce nie wnosi swoich wierszy do chunkingu tabeli zewnętrznej (RC4)', () => {
    const host = document.createElement('div');
    host.innerHTML =
      `<table><tbody>` +
      `<tr><td><p>W1</p></td></tr>` +
      `<tr><td><table><tbody><tr><td><p>N</p></td></tr></tbody></table></td></tr>` +
      `<tr><td><p>W3</p></td></tr>` +
      `</tbody></table>`;
    const table = host.querySelector('table') as HTMLTableElement;

    // 3 wiersze zewnętrzne × 100 px; 250 px budżetu → 2+1. Wiersz tabeli ZAGNIEŻDŻONEJ
    // nie może być traktowany jak wiersz zewnętrzny (duplikacja treści + zły chunking).
    const fragments = splitTable(table, 250, 250);
    expect(fragments.length).toBe(2);
    // Fragment 0: dokładnie 2 wiersze WŁASNE; tabela zagnieżdżona nietknięta w komórce.
    expect(fragments[0].querySelectorAll(':scope > tbody > tr').length).toBe(2);
    const nested = fragments[0].querySelector('td table') as HTMLTableElement;
    expect(nested).not.toBeNull();
    expect(nested.querySelectorAll('tr').length).toBe(1);
    expect(nested.textContent).toContain('N');
    expect(fragments[1].querySelectorAll('tr').length).toBe(1);
    expect(fragments[1].textContent).toContain('W3');
    // Treść „N" występuje w całości dokładnie raz (bez duplikatu jako wiersz zewnętrzny).
    const allText = fragments.map(f => f.textContent).join('');
    expect(allText.match(/N/g)?.length).toBe(1);
  });

  it('zapis scala fragmenty z powrotem w JEDEN wiersz (komórki sklejone, split-para scalone, markery zdjęte)', () => {
    const html =
      `<table data-split-table-id="st-9"><tbody>` +
      `<tr data-split-row-id="sr-9" data-row-height-tw="13032"><td>` +
      `<p>Początek akapitu</p></td></tr>` +
      `</tbody></table>` +
      `<table data-split-table-id="st-9"><tbody>` +
      `<tr data-split-row-id="sr-9" data-split-row="cont"><td>` +
      `<p data-split-para="cont" style="margin-top:0;"> i jego dokończenie.</p><p>Drugi.</p></td></tr>` +
      `</tbody></table>`;

    const merged = (component as unknown as { _mergeSplitTables(h: string): string })
      ._mergeSplitTables(html);

    const tmp = document.createElement('div');
    tmp.innerHTML = merged;
    expect(tmp.querySelectorAll('table').length).toBe(1);
    const trs = tmp.querySelectorAll('tr');
    expect(trs.length).toBe(1);
    // Jeden logiczny wiersz z jedną wysokością i bez markerów fragmentacji.
    expect(trs[0].getAttribute('data-row-height-tw')).toBe('13032');
    expect(trs[0].hasAttribute('data-split-row-id')).toBe(false);
    expect(trs[0].hasAttribute('data-split-row')).toBe(false);
    expect(merged).not.toContain('data-split-table-id');
    // Fragmenty akapitu sklejone w jeden (split-para przestaje istnieć).
    const paras = trs[0].querySelectorAll('p');
    expect(paras.length).toBe(2);
    expect(paras[0].textContent).toBe('Początek akapitu i jego dokończenie.');
    expect(merged).not.toContain('data-split-para');
  });

  it('pre-merge (keepIds) + ponowne cięcie reuse\'uje ID — HTML stabilny między repaginacjami', () => {
    const fragments = splitTable(tableWithBigListRow(), 250, 350);
    const rowId = fragments[0].querySelector('tr')!.getAttribute('data-split-row-id');
    const tableId = fragments[0].getAttribute('data-split-table-id');

    // Symulacja pre-merge z _repaginateNow: sklej fragmenty tabel, potem wiersze (keepIds).
    const target = fragments[0];
    const targetBody = target.querySelector('tbody')!;
    for (let i = 1; i < fragments.length; i++) {
      fragments[i].querySelectorAll('tr').forEach(tr => targetBody.appendChild(tr));
    }
    (component as unknown as { _mergeSplitRowsIn(t: HTMLTableElement, k: boolean): void })
      ._mergeSplitRowsIn(target, true);

    // Jeden logiczny wiersz z zachowanym id i kompletną listą (6 li, jeden <ol>).
    expect(target.querySelectorAll('tr').length).toBe(1);
    const mergedTr = target.querySelector('tr')!;
    expect(mergedTr.getAttribute('data-split-row-id')).toBe(rowId);
    expect(mergedTr.querySelectorAll('ol').length).toBe(1);
    expect(mergedTr.querySelectorAll('li').length).toBe(6);

    // Świeże cięcie scalonej tabeli: te same id tabeli i wiersza (bez churnu HTML → bez rebindu).
    const again = splitTable(target, 250, 350);
    expect(again.length).toBe(3);
    expect(again[0].getAttribute('data-split-table-id')).toBe(tableId);
    again.forEach(f =>
      expect(f.querySelector('tr')!.getAttribute('data-split-row-id')).toBe(rowId));
  });

  it('regresja: tabela wielowierszowa nadal dzieli się MIĘDZY wierszami (bez cięcia wewnątrz)', () => {
    const host = document.createElement('div');
    host.innerHTML =
      `<table><tbody>` +
      `<tr><td><p>W1</p></td></tr><tr><td><p>W2</p></td></tr><tr><td><p>W3</p></td></tr>` +
      `</tbody></table>`;
    const table = host.querySelector('table') as HTMLTableElement;

    const fragments = splitTable(table, 250, 250);
    expect(fragments.length).toBe(2);
    expect(fragments[0].querySelectorAll('tr').length).toBe(2);
    expect(fragments[1].querySelectorAll('tr').length).toBe(1);
    expect(fragments.every(f => f.querySelector('tr[data-split-row-id]') === null)).toBe(true);
  });

  it('w:cantSplit: wiersz wyższy niż CAŁA strona jest cięty wymuszenie (Word: nowa strona + przelew)', () => {
    // Pełny budżet świeżej strony (350/350), wiersz 600 px — bez cięcia byłby przycięty na dole strony.
    const fragments = splitTable(tableWithBigListRow(' data-cant-split="1"'), 350, 350);
    expect(fragments.length).toBe(2);
    expect(fragments.map(f => f.querySelectorAll('li').length)).toEqual([3, 3]);
    expect(fragments[1].querySelector('tr')!.getAttribute('data-split-row')).toBe('cont');
  });

  it('hRule=exact wyższy niż cała strona płynie dalej jak w Wordzie; nagłówek zostaje niedzielny', () => {
    expect(splitTable(tableWithBigListRow(' data-row-hrule="exact"'), 350, 350).length).toBe(2);
    expect(splitTable(tableWithBigListRow(' data-tbl-header="1"'), 350, 350).length).toBe(1);
  });

  it('cięcie akapitu na początku spanu nie zostawia pustej powłoki w głowie', () => {
    const p = document.createElement('p');
    p.innerHTML = '<span style="color:red">Pierwsza linia </span><span style="color:blue">druga linia</span>';
    const second = p.children[1].firstChild as Text;
    (component as unknown as Record<string, unknown>)['_findLineSplitPoint'] = () => ({ node: second, offset: 0 });
    const parts = (component as unknown as {
      _splitBlockAtBudget(b: HTMLElement, budget: number, m: HTMLElement, lh: number): [HTMLElement, HTMLElement] | null;
    })._splitBlockAtBudget(p, 100, document.createElement('div'), 20)!;

    expect(parts[0].innerHTML).toBe('<span style="color:red">Pierwsza linia </span>');
    expect(parts[1].innerHTML).toBe('<span style="color:blue">druga linia</span>');
  });

  it('<pre> cięty przed pustą linią nie gubi znaku nowej linii', () => {
    const pre = document.createElement('pre');
    pre.textContent = 'x\na }\n\nimport b';
    const text = pre.firstChild as Text;
    (component as unknown as Record<string, unknown>)['_findLineSplitPoint'] = () => ({ node: text, offset: 6 });
    const parts = (component as unknown as {
      _splitBlockAtBudget(b: HTMLElement, budget: number, m: HTMLElement, lh: number): [HTMLElement, HTMLElement] | null;
    })._splitBlockAtBudget(pre, 100, document.createElement('div'), 20)!;

    // Cięcie cofnięte o linię: głowa nie rośnie o pustą linię, ogon nie zaczyna się od \n.
    expect(parts[0].textContent).toBe('x\n');
    expect(parts[1].textContent).toBe('a }\n\nimport b');
    // Po rebindzie przez parser HTML i scaleniu tekst jest identyczny ze źródłem.
    const merged = (component as unknown as { _mergeSplitParagraphs(h: string): string })
      ._mergeSplitParagraphs(parts[0].outerHTML + parts[1].outerHTML);
    const tmp = document.createElement('div');
    tmp.innerHTML = merged;
    expect(tmp.querySelectorAll('pre').length).toBe(1);
    expect(tmp.textContent).toBe('x\na }\n\nimport b');
  });

  it('Enter w punkcie listy-kontynuacji NIE rozcina listy; pusta kontynuacja po Enterze nie zostawia pustej linii', () => {
    const host = document.createElement('div');
    host.className = 'editor-content';
    host.innerHTML =
      '<ol><li>1</li></ol><ol data-split-para="cont" start="2"><li>2</li><li>nowy</li></ol>';
    document.body.appendChild(host);
    try {
      const range = document.createRange();
      range.setStart(host.querySelectorAll('li')[2].firstChild!, 0);
      range.collapse(true);
      const sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
      (component as unknown as { _detachSplitContAfterEnter(): void })._detachSplitContAfterEnter();
      expect(host.children[1].getAttribute('data-split-para')).toBe('cont');
    } finally {
      host.remove();
    }

    const merged = (component as unknown as { _mergeSplitParagraphs(h: string): string })
      ._mergeSplitParagraphs('<p>głowa</p><p data-split-para="cont" style="margin-top:0px"><br></p><p>dalej</p>');
    expect(merged).toBe('<p>głowa</p><p>dalej</p>');
  });

  it('Enter w fragmencie-kontynuacji: nowy akapit przestaje być kontynuacją (nie skleja się z poprzednim)', () => {
    const host = document.createElement('div');
    host.className = 'editor-content';
    host.innerHTML =
      '<p style="margin-top: 4px;">głowa</p><p data-split-para="cont" style="margin-top:0px">ogon</p>' +
      '<p data-split-para="cont" style="margin-top:0px">nowy</p>';
    document.body.appendChild(host);
    try {
      const range = document.createRange();
      range.setStart(host.children[2].firstChild!, 0);
      range.collapse(true);
      const sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);

      (component as unknown as { _detachSplitContAfterEnter(): void })._detachSplitContAfterEnter();

      const merged = (component as unknown as { _mergeSplitParagraphs(h: string): string })
        ._mergeSplitParagraphs(host.innerHTML);
      // Nowy akapit odzyskuje autorski margin-top głowy (zero kontynuacji go nadpisało).
      expect(merged).toBe('<p style="margin-top: 4px;">głowaogon</p><p style="margin-top: 4px;">nowy</p>');
    } finally {
      host.remove();
    }
  });

  it('goła treść inline w komórce: wiersz jest cięty, a scalenie przywraca komórkę bez zmian', () => {
    const cellHtml = 'goły tekst<br>druga linia<p>A</p><p>B</p><p>C</p>';
    const host = document.createElement('div');
    host.innerHTML = `<table><tbody><tr><td>${cellHtml}</td></tr></tbody></table>`;
    const table = host.querySelector('table') as HTMLTableElement;
    // Wysokość wiersza liczona z owijką (jak realny layout): 4 bloki × 100.
    (component as unknown as Record<string, unknown>)['_measureTableRowsHeight'] =
      (_t: HTMLTableElement, subset: HTMLTableRowElement[]) => subset.reduce((sum, tr) =>
        sum + tr.querySelectorAll('p').length * 100 + (tr.querySelector('p[data-cell-wrap]') || !tr.textContent!.includes('goły') ? 0 : 100), 0);

    const fragments = splitTable(table, 250, 350);
    expect(fragments.length).toBe(2);
    const headCell = fragments[0].querySelector('td')!;
    // Treść inline dostała prezentacyjny akapit; nic nie zginęło.
    expect(headCell.querySelector('p[data-cell-wrap]')?.innerHTML).toBe('goły tekst<br>druga linia');
    expect(fragments.map(f => f.textContent).join('')).toBe('goły tekstdruga liniaABC');

    const merged = (component as unknown as { _mergeSplitTables(h: string): string })
      ._mergeSplitTables(fragments.map(f => f.outerHTML).join(''));
    const tmp = document.createElement('div');
    tmp.innerHTML = merged;
    expect(tmp.querySelectorAll('tr').length).toBe(1);
    expect(tmp.querySelector('td')!.innerHTML).toBe(cellHtml);
  });

  it('inline height wiersza wraca po scaleniu fragmentów (ręczny resize nie ginie po cięciu)', () => {
    const fragments = splitTable(tableWithBigListRow(), 250, 350);
    fragments.forEach(f => expect(f.querySelector('tr')!.style.height).toBe(''));

    const merged = (component as unknown as { _mergeSplitTables(h: string): string })
      ._mergeSplitTables(fragments.map(f => f.outerHTML).join(''));
    const tmp = document.createElement('div');
    tmp.innerHTML = merged;
    const tr = tmp.querySelector('tr') as HTMLTableRowElement;
    expect(tmp.querySelectorAll('tr').length).toBe(1);
    expect(tr.style.height).toBe('868px');
    expect(tr.hasAttribute('data-split-row-h')).toBe(false);
  });

  it('zwykły div z liniami (wklejony listing) dzieli się MIĘDZY dziećmi; div z klasą zostaje niedzielny', () => {
    const anyC = component as unknown as Record<string, unknown>;
    anyC['_measureChildEdges'] = (container: HTMLElement) =>
      Array.from(container.children).map((_c, i) => ({ top: i * 100, bottom: (i + 1) * 100 }));
    const split = (el: HTMLElement) => (component as unknown as {
      _splitBlockAtBudget(b: HTMLElement, budget: number, m: HTMLElement, lh: number): [HTMLElement, HTMLElement] | null;
    })._splitBlockAtBudget(el, 250, document.createElement('div'), 20);

    const div = document.createElement('div');
    div.setAttribute('style', 'font-family:Consolas');
    div.innerHTML = '<div>l1</div><div>l2</div><div>l3</div><div>l4</div>';
    const parts = split(div)!;
    expect(parts).not.toBeNull();
    expect(parts[0].children.length).toBe(2);
    expect(parts[1].children.length).toBe(2);
    expect(parts[1].getAttribute('data-split-para')).toBe('cont');

    // Zapis skleja fragmenty z powrotem w jeden kontener.
    const merged = (component as unknown as { _mergeSplitParagraphs(h: string): string })
      ._mergeSplitParagraphs(parts[0].outerHTML + parts[1].outerHTML);
    expect(merged).toBe('<div style="font-family:Consolas"><div>l1</div><div>l2</div><div>l3</div><div>l4</div></div>');

    const marker = document.createElement('div');
    marker.className = 'docx-section-break';
    marker.innerHTML = '<div>a</div><div>b</div><div>c</div><div>d</div>';
    expect(split(marker)).toBeNull();
  });
});
