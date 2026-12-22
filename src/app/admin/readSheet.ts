/**
 * Reads an Excel (.xlsx) or CSV file in the browser, with no library: an .xlsx file is a zip of XML files, the browser
 * can unzip (DecompressionStream) and read XML (DOMParser) by itself. Every sheet is returned as rows of text.
 */

export type SheetTab = { name: string; rows: string[][] };

export async function readSheetFile(file: File): Promise<SheetTab[]> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".csv") || lower.endsWith(".txt") || file.type === "text/csv") {
    return [{ name: file.name.replace(/\.[^.]+$/, ""), rows: parseCsv(await file.text()) }];
  }
  if (lower.endsWith(".xls")) {
    throw new Error("This is an old Excel file (.xls). Please save it as .xlsx (Excel Workbook) or CSV and choose it again.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new Error("This file couldn't be read. Please choose an Excel (.xlsx) or CSV file.");
  }
  return readXlsx(bytes);
}

/* ---------- CSV ---------- */

export function parseCsv(text: string): string[][] {
  text = text.replace(/^\uFEFF/, "");
  const firstLine = text.slice(0, text.indexOf("\n") >>> 0);
  const count = (ch: string) => firstLine.split(ch).length - 1;
  const sep = count("\t") > count(",") ? "\t" : count(";") > count(",") ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"' && cell === "") {
      quoted = true;
    } else if (ch === sep) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/* ---------- XLSX ---------- */

async function unzip(bytes: Uint8Array): Promise<Map<string, () => Promise<string>>> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // The "end of central directory" record is at the end of the file, after an optional comment.
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("This file couldn't be read. Please choose an Excel (.xlsx) or CSV file.");

  const entries = view.getUint16(eocd + 10, true);
  let p = view.getUint32(eocd + 16, true);
  const files = new Map<string, () => Promise<string>>();
  const decoder = new TextDecoder();

  for (let n = 0; n < entries; n++) {
    if (view.getUint32(p, true) !== 0x02014b50) break;
    const method = view.getUint16(p + 10, true);
    const size = view.getUint32(p + 20, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const local = view.getUint32(p + 42, true);
    const name = decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;

    files.set(name, async () => {
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = bytes.slice(start, start + size);
      if (method === 0) return decoder.decode(data);
      if (method !== 8) throw new Error("This Excel file uses a format that can't be read. Please save it as CSV and try again.");
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return new Response(stream).text();
    });
  }
  return files;
}

const byTag = (el: Document | Element, tag: string) => Array.from(el.getElementsByTagNameNS("*", tag));
const attr = (el: Element, localName: string) => Array.from(el.attributes).find((a) => a.localName === localName)?.value ?? "";

function columnIndex(ref: string): number {
  const letters = ref.match(/^[A-Z]+/i)?.[0].toUpperCase() ?? "";
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

/** The text of a shared or inline string, leaving out phonetic hints. */
const stringText = (el: Element) =>
  byTag(el, "t")
    .filter((t) => !t.parentElement || t.parentElement.localName !== "rPh")
    .map((t) => t.textContent ?? "")
    .join("");

async function readXlsx(bytes: Uint8Array): Promise<SheetTab[]> {
  const files = await unzip(bytes);
  const xml = async (path: string) => {
    const read = files.get(path);
    return read ? new DOMParser().parseFromString(await read(), "application/xml") : null;
  };

  const workbook = await xml("xl/workbook.xml");
  const rels = await xml("xl/_rels/workbook.xml.rels");
  if (!workbook || !rels) throw new Error("This file couldn't be read. Please choose an Excel (.xlsx) or CSV file.");

  const targets = new Map(byTag(rels, "Relationship").map((r) => [attr(r, "Id"), attr(r, "Target")]));
  const shared = await xml("xl/sharedStrings.xml");
  const strings = shared ? byTag(shared, "si").map(stringText) : [];

  const tabs: SheetTab[] = [];
  for (const sheet of byTag(workbook, "sheet")) {
    const target = targets.get(attr(sheet, "id"));
    if (!target) continue;
    const path = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`;
    const doc = await xml(path);
    if (!doc) continue;

    const rows: string[][] = [];
    let nextRow = 0;
    for (const row of byTag(doc, "row")) {
      const r = Number(attr(row, "r")) - 1;
      const rowIndex = Number.isInteger(r) && r >= 0 ? r : nextRow;
      nextRow = rowIndex + 1;
      const cells: string[] = [];
      let nextCol = 0;
      for (const c of byTag(row, "c")) {
        const ref = attr(c, "r");
        const col = ref ? columnIndex(ref) : nextCol;
        nextCol = col + 1;
        const type = attr(c, "t");
        const v = byTag(c, "v")[0]?.textContent ?? "";
        let text: string;
        if (type === "s") text = strings[Number(v)] ?? "";
        else if (type === "inlineStr") text = byTag(c, "is")[0] ? stringText(byTag(c, "is")[0]) : "";
        else if (type === "b") text = v === "1" ? "TRUE" : "FALSE";
        else text = v;
        cells[col] = text;
      }
      rows[rowIndex] = Array.from(cells, (x) => x ?? "");
    }
    tabs.push({ name: attr(sheet, "name") || `Sheet ${tabs.length + 1}`, rows: Array.from(rows, (x) => x ?? []) });
  }
  if (tabs.length === 0) throw new Error("No sheets were found in this file.");
  return tabs;
}
