/* A hex dump of some text's UTF-8 bytes, laid out like `xxd`: offset, sixteen bytes in two
   groups of eight, then the printable characters (others shown as "."). */

export interface HexRow {
  /** "00000010" */
  offset: string;
  /** "48 65 6c 6c 6f 2c 20 77  6f 72 6c 64 21 0a      " — padded on the last row so columns line up. */
  bytes: string;
  /** "Hello, world!." */
  ascii: string;
}

const BYTES_PER_ROW = 16;
const printable = (b: number) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '.');

export function hexdump(text: string): { rows: HexRow[]; length: number } {
  const bytes = new TextEncoder().encode(text);
  const rows: HexRow[] = [];
  for (let at = 0; at < bytes.length; at += BYTES_PER_ROW) {
    const row = [...bytes.subarray(at, at + BYTES_PER_ROW)];
    const cells = Array.from({ length: BYTES_PER_ROW }, (_, i) =>
      i < row.length ? row[i]!.toString(16).padStart(2, '0') : '  ',
    );
    rows.push({
      offset: at.toString(16).padStart(8, '0'),
      bytes: `${cells.slice(0, 8).join(' ')}  ${cells.slice(8).join(' ')}`,
      ascii: row.map(printable).join(''),
    });
  }
  return { rows, length: bytes.length };
}
