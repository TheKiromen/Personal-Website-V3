/**
 * The picture's logo as a cell mask. A cell is one number: row * COLS + column.
 * To swap the logo, change createLogoShape; the stages only use what it returns.
 */

export const COLS = 44;
export const ROWS = 20;

export interface LogoShape {
  /** Cells of the logo, top to bottom. */
  cells: number[];
  has: ReadonlySet<number>;
  /** Cells that Build leaves red and Test fixes. */
  bugs: ReadonlySet<number>;
}

export const colOf = (k: number): number => k % COLS;
export const rowOf = (k: number): number => Math.floor(k / COLS);

/**
 * The </> logo: 18 rows by 42 columns with one empty cell on every side. Brackets run at 45
 * degrees with a flat two-row tip, the slash steps one cell every two rows.
 */
export function createLogoShape(): LogoShape {
  const height = 18;
  const stroke = 4;
  const gap = 3;
  const margin = 1;
  const bracketDepth = (height - 2) / 2;
  const bracketWidth = bracketDepth + stroke;
  const slashWidth = height / 2 - 1 + stroke;
  const slashStart = margin + bracketWidth + gap;
  const rightStart = slashStart + slashWidth + gap;

  const cells: number[] = [];
  for (let i = 0; i < height; i++) {
    const depth = Math.max(0, Math.abs(i - (height - 1) / 2) - 0.5);
    const slashStep = Math.floor((height - 1 - i) / 2);
    const starts = [margin + depth, slashStart + slashStep, rightStart + (bracketDepth - depth)];
    for (const start of starts) {
      for (let x = 0; x < stroke; x++) cells.push((margin + i) * COLS + start + x);
    }
  }

  // Bugs: 2 x 2 blocks at fixed places in the shape (four over the logo, two more on the right
  // bracket), and one single cell low on the slash
  const block = (k: number): number => Math.floor(rowOf(k) / 2) * COLS + Math.floor(colOf(k) / 2);
  const rightCells = cells.filter((k) => colOf(k) >= rightStart);
  const pick = (from: number[], share: number): number =>
    block(from[Math.floor(share * from.length)]!);
  const spots = new Set([
    ...[0.07, 0.25, 0.5, 0.78].map((share) => pick(cells, share)),
    ...[0.22, 0.68].map((share) => pick(rightCells, share)),
  ]);
  const bugs = new Set(cells.filter((k) => spots.has(block(k))));
  bugs.add(15 * COLS + 18);

  return { cells, has: new Set(cells), bugs };
}
