// Where the plates of the stack are, counted in rows of text. The style sheet turns rows into sizes.
export const DEEP = 5; // from the front edge of a plate to its back edge
export const APART = 4; // from one plate to the next, when the stack is taken apart

/**
 * One entry per part, from the top plate down: `row` where it hangs when the stack is apart, and `slide`, how
 * far it moves when the stack is put together. Only plates that are needed take up a row of the block, which
 * comes together in the middle.
 */
export function arrange(parts, needed) {
  const top = Math.floor(((parts.length - 1) * APART + 1 - needed.length) / 2);
  let taken = 0;
  return parts.map(({ id }, index) => {
    const row = index * APART;
    const place = top + taken;
    if (needed.includes(id)) taken += 1;
    return { row, slide: place - row };
  });
}
