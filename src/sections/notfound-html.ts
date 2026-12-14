/** The "404" built from pixels, for 404.html. Used by vite.config.ts at build time. */

// prettier-ignore
const FOUR = ['...X.', '..XX.', '.X.X.', 'X..X.', 'XXXXX', '...X.', '...X.'];
// prettier-ignore
const ZERO = ['.XXX.', 'X...X', 'X...X', 'X...X', 'X...X', 'X...X', '.XXX.'];

const STEP = 11; // column spacing inside a digit; rows are 10 apart
const DIGIT = 66; // from one digit to the next
const SIZE = 8;
const WIDTH = 2 * DIGIT + 4 * STEP + SIZE;
const EMPTY = 'rgba(57,62,70,.55)';

export function pixels404(): string {
  const rects = [FOUR, ZERO, FOUR].flatMap((digit, n) =>
    digit.flatMap((row, r) =>
      [...row].map((cell, c) => {
        const x = n * DIGIT + c * STEP;
        const t = x / WIDTH; // teal to green, left to right
        const fill =
          cell === 'X' ? `rgb(0,${Math.round(173 + 27 * t)},${Math.round(181 - 181 * t)})` : EMPTY;
        return `<rect x="${x}" y="${r * 10}" width="${SIZE}" height="${SIZE}" fill="${fill}"/>`;
      }),
    ),
  );
  return `<svg class="pixels" viewBox="0 0 ${WIDTH} 68" role="img" aria-label="404">${rects.join('')}</svg>`;
}
