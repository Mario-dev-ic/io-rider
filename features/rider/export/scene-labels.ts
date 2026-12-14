import type { InputChannel } from "../model";

export function sceneLabels(inputs: readonly InputChannel[], labelLimit: number) {
  return inputs.map(({ source }, index) => {
    const number = index + 1;
    const label = source.normalize("NFKD").replace(/\p{Mark}/gu, "")
      .replace(/[^\x20-\x7e]|["\\]/g, " ").trim().replace(/ +/g, " ")
      .slice(0, labelLimit).trimEnd() || `Input ${number}`;
    return { number, source, label };
  });
}

export function requireInputCount(inputs: readonly InputChannel[], limit: number) {
  if (!inputs.length || inputs.length > limit) {
    throw new Error(`The mixer file needs between 1 and ${limit} inputs.`);
  }
}

// Replace only the quoted channel name; preserve the config suffix and every
// other line, including the original line endings and any BOM.
export function replaceScnLabels(
  template: string, inputs: readonly InputChannel[], limit: number, configFields: RegExp,
) {
  requireInputCount(inputs, limit);
  const labels = sceneLabels(inputs, 12);
  const updated = new Set<number>();
  const scene = template.replace(
    /^(\uFEFF?\/ch\/(\d{2})\/config[ \t]+)"(?:[^"\\\r\n]|\\[^\r\n])*"([ \t][^\r\n]*)/gm,
    (match: string, prefix: string, digits: string, suffix: string) => {
      const row = labels[Number(digits) - 1];
      if (!row) return match;
      if (!configFields.test(suffix)) throw new Error(`Channel ${digits} does not match the selected mixer format.`);
      if (updated.has(row.number)) throw new Error(`The scene contains duplicate configuration for channel ${digits}.`);
      updated.add(row.number);
      return `${prefix}"${row.label}"${suffix}`;
    },
  );

  const missing = labels.filter(({ number }) => !updated.has(number));
  if (missing.length) {
    throw new Error(`The base scene is missing channel configuration for ${missing.map(({ number }) => number).join(", ")}.`);
  }
  return scene;
}
