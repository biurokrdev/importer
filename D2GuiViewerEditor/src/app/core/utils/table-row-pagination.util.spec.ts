import {
  getTableRowPaginationState,
  setTableRowAllowBreak,
  setTableRowRepeatHeader
} from './table-row-pagination.util';

function mount(html: string): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);
  return host;
}

const rowsOf = (host: HTMLElement) => Array.from(host.querySelectorAll('tr'));

describe('table-row-pagination.util', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('reads cantSplit (direct and inherited) and tblHeader of the row', () => {
    const host = mount('<table><tbody>' +
      '<tr data-tbl-header="1" data-cant-split="1"><td>H</td></tr>' +
      '<tr data-cant-split-eff="1"><td>a</td></tr>' +
      '<tr data-cant-split="0"><td>b</td></tr>' +
      '<tr><td>c</td></tr></tbody></table>');
    const [h, a, b, c] = rowsOf(host);
    expect(getTableRowPaginationState(h)).toEqual({ allowBreak: false, repeatHeader: true });
    expect(getTableRowPaginationState(a)).toEqual({ allowBreak: false, repeatHeader: false });
    expect(getTableRowPaginationState(b)).toEqual({ allowBreak: true, repeatHeader: false });
    expect(getTableRowPaginationState(c)).toEqual({ allowBreak: true, repeatHeader: false });
    expect(getTableRowPaginationState(null)).toBeNull();
  });

  it('allowing a break writes an explicit override and drops the inherited marker', () => {
    const host = mount('<table><tbody><tr data-cant-split-eff="1"><td>a</td></tr>' +
      '<tr data-cant-split="1"><td>b</td></tr></tbody></table>');
    const [a, b] = rowsOf(host);
    setTableRowAllowBreak(a, true);
    expect(a.outerHTML).toBe('<tr data-cant-split="0"><td>a</td></tr>');
    // Drugi wiersz nietknięty — przełącznik dotyczy tylko wiersza z karetką.
    expect(b.getAttribute('data-cant-split')).toBe('1');
    setTableRowAllowBreak(a, false);
    expect(a.getAttribute('data-cant-split')).toBe('1');
  });

  it('applies the break setting to every fragment of a row split across pages', () => {
    const host = mount(
      '<table data-split-table-id="st-1"><tbody><tr data-cant-split="1" data-split-row-id="sr-1"><td>a1</td></tr></tbody></table>' +
      '<p>stopka strony</p>' +
      '<table data-split-table-id="st-1"><tbody><tr data-cant-split="1" data-split-row-id="sr-1" data-split-row="cont"><td>a2</td></tr></tbody></table>');
    const [head, tail] = rowsOf(host);
    setTableRowAllowBreak(tail, true);
    expect(head.getAttribute('data-cant-split')).toBe('0');
    expect(tail.getAttribute('data-cant-split')).toBe('0');
  });

  it('repeat header on covers rows from the first to the current one; off clears current and below', () => {
    const host = mount('<table><tbody><tr><td>1</td></tr><tr><td>2</td></tr><tr><td>3</td></tr></tbody></table>');
    const [r1, r2, r3] = rowsOf(host);
    setTableRowRepeatHeader(r2, true);
    expect([r1, r2, r3].map(r => r.getAttribute('data-tbl-header'))).toEqual(['1', '1', null]);
    setTableRowRepeatHeader(r1, false);
    expect([r1, r2, r3].map(r => r.hasAttribute('data-tbl-header'))).toEqual([false, false, false]);
  });

  it('turning the header off from a later page reaches the source row in the first fragment', () => {
    const host = mount(
      '<table data-split-table-id="st-2"><tbody><tr data-tbl-header="1"><td>H</td></tr><tr><td>a</td></tr></tbody></table>' +
      '<table data-split-table-id="st-2"><tbody><tr data-tbl-header="1" data-repeated-header="1" contenteditable="false"><td>H</td></tr><tr><td>b</td></tr></tbody></table>');
    const [source, , copy, b] = rowsOf(host);
    // Kopia nagłówka wskazuje swój wiersz źródłowy.
    expect(getTableRowPaginationState(copy)).toEqual({ allowBreak: true, repeatHeader: true });
    // Wiersz „b" jest drugim wierszem logicznym: wyłączenie na nim nie rusza nagłówka powyżej.
    setTableRowRepeatHeader(b, false);
    expect(source.getAttribute('data-tbl-header')).toBe('1');
    setTableRowRepeatHeader(copy, false);
    expect(source.hasAttribute('data-tbl-header')).toBe(false);
  });

  it('does not reach into another table sharing no split id', () => {
    const host = mount('<table><tbody><tr><td>x</td></tr></tbody></table>' +
      '<table><tbody><tr><td>y</td></tr></tbody></table>');
    const [x, y] = rowsOf(host);
    setTableRowRepeatHeader(x, true);
    setTableRowAllowBreak(x, false);
    expect(y.attributes.length).toBe(0);
  });
});
