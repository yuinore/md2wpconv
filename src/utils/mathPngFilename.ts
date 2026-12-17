const MAX_FILENAME_LENGTH = 50;

/**
 * Build a PNG filename from a 1-based formula index and the formula text.
 * Example: `01_frac-1-10.png`
 */
export function buildMathPngFilename(index: number, formula: string): string {
  const prefix = index < 100 ? String(index).padStart(2, '0') : String(index);
  const slug = slugifyFormula(formula);
  const filename = `${prefix}_${slug}.png`;
  if (filename.length <= MAX_FILENAME_LENGTH) {
    return filename;
  }
  return filename.slice(0, MAX_FILENAME_LENGTH).replace(/-+$/g, '');
}

function slugifyFormula(formula: string): string {
  const slug = stripEnvironmentCommands(formula)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug === '' ? 'formula' : slug;
}

/** Drop `\begin{...}` / `\end{...}` commands and the environment name. */
function stripEnvironmentCommands(formula: string): string {
  return formula.replace(/\\(?:begin|end)\{[^}]*\}/g, '');
}
