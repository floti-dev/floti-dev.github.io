// The home page's tagline as copy.yaml writes it: a list of lines, with
// *stars* around the words set in blue. The page (src/copy.ts) and the share
// picture (scripts/og-image.mjs) both read it here.

/**
 * @param {readonly string[]} lines
 * @returns {{ text: string, blue: boolean }[][]} each line's runs of words
 */
export function headlineRuns(lines) {
  return lines.map((line) => {
    const parts = line.split('*');
    if (parts.length % 2 === 0) throw new Error(`"${line}" has a * without its pair.`);
    return parts.map((text, i) => ({ text, blue: i % 2 === 1 })).filter(({ text }) => text !== '');
  });
}

/**
 * @param {readonly string[]} lines
 * @returns {string} the tagline as one plain sentence
 */
export function headlineText(lines) {
  return headlineRuns(lines)
    .map((runs) => runs.map(({ text }) => text).join(''))
    .join(' ');
}
