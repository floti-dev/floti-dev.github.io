/* SVG files drawn into the page, so its tokens colour them. */

/** The file's drawing without its own name or comments: decorative, or an
 * image called `label`. */
export function inlineSvg(source: string, className: string, label?: string): string {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim()
    .replace(/\s(role|aria-label)="[^"]*"/g, '')
    .replace('<svg ', `<svg class="${className}" ${a11y} `);
}

/** The file's drawing as a symbol, for `<use href="#id">`. */
export function svgSymbol(source: string, id: string): string {
  return source.trim().replace(/<svg xmlns="[^"]*"/, `<symbol id="${id}"`).replace('</svg>', '</symbol>');
}
