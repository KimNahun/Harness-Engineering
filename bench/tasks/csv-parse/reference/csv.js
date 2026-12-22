'use strict';
function parseCsv(text, options = {}) {
  if (text.startsWith('\uFEFF')) text = text.slice(1);
  const rows = [];
  let row = [], field = '', i = 0, quoted = false, started = false;
  const endField = () => { row.push(field); field = ''; quoted = false; };
  const endRow = () => { endField(); rows.push(row); row = []; started = false; };
  while (i < text.length) {
    const c = text[i];
    if (field === '' && !quoted && c === '"' && !fieldHasContent()) {
      quoted = true; started = true; i++;
      let closed = false;
      while (i < text.length) {
        if (text[i] === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          i++; closed = true; break;
        }
        field += text[i++];
      }
      if (!closed) throw new SyntaxError('unclosed quote');
      const n = text[i];
      if (!(n === undefined || n === ',' || n === '\n' || (n === '\r' && text[i + 1] === '\n'))) throw new SyntaxError('char after closing quote');
      continue;
    }
    started = true;
    if (c === ',') { endField(); i++; continue; }
    if (c === '\n') { endRow(); i++; continue; }
    if (c === '\r' && text[i + 1] === '\n') { endRow(); i += 2; continue; }
    field += c; i++;
  }
  if (started || row.length) endRow();
  function fieldHasContent() { return false; }
  if (!options.header) return rows;
  if (rows.length === 0) return [];
  const [keys, ...rest] = rows;
  return rest.map((r) => {
    if (r.length !== keys.length) throw new RangeError('column count mismatch');
    return Object.fromEntries(keys.map((k, j) => [k, r[j]]));
  });
}
module.exports = { parseCsv };
