/* global figma */
const changed = [];
const incoming = [{ type: 'SOLID', color: { r: 1, g: 0.86, b: 0.48 } }];
const outgoing = [{ type: 'SOLID', color: { r: 0.68, g: 0.85, b: 1 } }];

function restore() {
  while (changed.length) {
    const { table, row, column, field, original, applied } = changed.pop();
    if (table.removed || row >= table.numRows || column >= table.numColumns)
      continue;
    if (table.cellAt(row, 1).text.characters !== field) continue;
    const cell = table.cellAt(row, column);
    // 강조 중 다른 사람이 바꾼 색은 보존한다.
    if (JSON.stringify(cell.fills) === applied) cell.fills = original;
  }
}

function highlight(table, row, receives, sends) {
  const field = table.cellAt(row, 1).text.characters;
  for (let column = 0; column < table.numColumns; column++) {
    const cell = table.cellAt(row, column);
    // 보드가 스타일 라이브러리를 쓰는 경우 기존 연결을 보존한다.
    if (cell.fillStyleId || cell.fills === figma.mixed) continue;
    const original = cell.fills;
    // 두 역할이 겹치면 컬럼 이름은 노란색, 참조 대상이 적힌 키 셀은 파란색으로 둔다.
    cell.fills = sends && (!receives || column === 2) ? outgoing : incoming;
    changed.push({
      table,
      row,
      column,
      field,
      original,
      applied: JSON.stringify(cell.fills),
    });
  }
}

function refresh() {
  restore();
  const selection = figma.currentPage.selection;
  if (selection.length !== 1 || selection[0].type !== 'TABLE') return;
  const selected = selection[0];
  if (selected.numColumns !== 3 || selected.parent.type !== 'SECTION') return;
  const fields = new Map();
  for (const table of selected.parent.children) {
    if (table.type !== 'TABLE' || table.numColumns !== 3) continue;
    const name = table.cellAt(0, 0).text.characters.trim();
    for (let row = 1; row < table.numRows; row++) {
      const field = table.cellAt(row, 1).text.characters.trim();
      const parts = table.cellAt(row, 2).text.characters.split('→');
      const target = parts.length === 2 ? parts[1].trim() : '';
      fields.set(name + '.' + field, {
        table,
        row,
        target,
        receives: false,
        sends: false,
      });
    }
  }
  for (const source of fields.values()) {
    const target = fields.get(source.target);
    if (!target || source.table.id === target.table.id) continue;
    if (target.table.id === selected.id)
      source.receives = target.receives = true;
    if (source.table.id === selected.id) source.sends = target.sends = true;
  }
  for (const field of fields.values()) {
    if (field.receives || field.sends)
      highlight(field.table, field.row, field.receives, field.sends);
  }
}

figma.showUI('', { visible: false });
figma.notify('노랑은 참조받는 관계, 파랑은 다른 테이블을 참조하는 관계예요.', {
  timeout: 3500,
});
figma.on('selectionchange', refresh);
figma.on('close', restore);
refresh();
