function makeXlsx(sheets) {
  const enc = new TextEncoder(), x = s => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const col = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26);
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', K = 'http://schemas.openxmlformats.org/package/2006/';
  const T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const files = {
    '[Content_Types].xml': `${H}<Types xmlns="${K}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${H}<Relationships xmlns="${K}relationships"><Relationship Id="r1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${H}<workbook xmlns="${M}" xmlns:r="${O}"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="r${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${H}<Relationships xmlns="${K}relationships">${sheets.map((s, i) => `<Relationship Id="r${i + 1}" Type="${O}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rs" Type="${O}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${H}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="맑은 고딕"/></font><font><b/><sz val="11"/><name val="맑은 고딕"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE7EEF0"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
  };
  sheets.forEach((s, n) => files[`xl/worksheets/sheet${n + 1}.xml`] = `${H}<worksheet xmlns="${M}">${s.head ? '' : '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'}<cols>${s.rows[s.head || 0].map((h, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(40, Math.max(...s.rows.slice(s.head || 0).map(r => [...String(r[i] ?? '')].reduce((a, c) => a + (c > 'ÿ' ? 2.1 : 1.1), 2))))}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => { const f = v && v.f, a = `r="${col(j)}${i + 1}" s="${i === (s.head || 0) ? 1 : 0}"`; return v === '' || v == null ? '' : f ? `<c ${a}><f>${x(f)}</f><v>${v.v}</v></c>` : typeof v === 'number' ? `<c ${a}><v>${v}</v></c>` : `<c ${a} t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData></worksheet>`);
  const tab = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const v of b) c = tab[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const le = (...a) => { const o = []; a.forEach(([v, n]) => { for (let i = 0; i < n; i++) o.push(Math.floor(v / 256 ** i) & 255); }); return new Uint8Array(o); };
  const out = [], dir = []; let at = 0, cnt = 0, dl = 0;
  for (const [n, s] of Object.entries(files)) {
    const nm = enc.encode(n), d = enc.encode(s), c = crc(d), core = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [d.length, 4], [d.length, 4], [nm.length, 2], [0, 2]];
    const h = le([0x04034b50, 4], ...core); out.push(h, nm, d);
    const q = le([0x02014b50, 4], [20, 2], ...core, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]); dir.push(q, nm); dl += q.length + nm.length;
    at += h.length + nm.length + d.length; cnt++;
  }
  return new Blob([...out, ...dir, le([0x06054b50, 4], [0, 2], [0, 2], [cnt, 2], [cnt, 2], [dl, 4], [at, 4], [0, 2])], { type: T + 'sheet' });
}
