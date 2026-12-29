/* The pages' wording, read from copy.yaml at the repository root.
 *
 * SHAPE lists every entry the page uses. Each is checked at build time: a
 * missing or empty entry stops the build with a message naming it, and an
 * entry the page does not use is reported, since it is most likely a typo. */
import { parse } from 'yaml';
import source from '../copy.yaml?raw';

const TEXT = 'text';
const LIST = 'list';

const SHAPE = {
  page: { title: TEXT, description: TEXT },
  nav: { home: TEXT, features: TEXT, docs: TEXT, github: TEXT },
  hero: { headline: LIST, install: TEXT, docs: TEXT, systems: LIST },
  agents: { unsupported: TEXT },
  showcases: {
    collaboration: { headline: TEXT },
    setup: { headline: TEXT, body: TEXT },
    plugins: { headline: TEXT, body: TEXT },
  },
  graphics: { window: TEXT, collaboration: TEXT, setup: TEXT, plugins: TEXT },
  footer: { install_guide: TEXT, github: TEXT },
  install_box: {
    system: TEXT,
    unix: TEXT,
    windows: TEXT,
    copy: TEXT,
    copied: TEXT,
    selected: TEXT,
    copied_status: TEXT,
    selected_status: TEXT,
    not_live: TEXT,
  },
  guide: { label: TEXT, contents: TEXT },
  not_found: { title: TEXT, code: TEXT, headline: TEXT, link: TEXT },
} as const;

type Shape = { readonly [key: string]: typeof TEXT | typeof LIST | Shape };
type Read<S> = S extends typeof TEXT
  ? string
  : S extends typeof LIST
    ? string[]
    : { [K in keyof S]: Read<S[K]> };
export type Copy = Read<typeof SHAPE>;

class CopyError extends Error {
  constructor(message: string) {
    super(`copy.yaml: ${message}`);
    this.name = 'CopyError';
  }
}

function missing(path: string): never {
  throw new CopyError(`"${path}" is missing or empty. Add it to copy.yaml at the root of the repository.`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function read(shape: Shape, value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) return missing(path || 'the whole file');
  const out: Record<string, unknown> = {};
  for (const [key, kind] of Object.entries(shape)) {
    const here = path ? `${path}.${key}` : key;
    const entry = value[key];
    if (kind === TEXT) {
      if (typeof entry !== 'string' || entry.trim() === '') missing(here);
      out[key] = entry.trim();
    } else if (kind === LIST) {
      if (!Array.isArray(entry) || entry.length === 0) missing(here);
      out[key] = entry.map((item, i) => {
        if (typeof item !== 'string' || item.trim() === '') missing(`${here}[${i}]`);
        return item.trim();
      });
    } else {
      out[key] = read(kind, entry, here);
    }
  }
  for (const key of Object.keys(value)) {
    if (!(key in shape)) console.warn(`copy.yaml: "${path ? `${path}.` : ''}${key}" is not used by the page.`);
  }
  return out;
}

function load(): Copy {
  let data: unknown;
  try {
    data = parse(source);
  } catch (error) {
    throw new CopyError(`it could not be read as YAML: ${(error as Error).message}`);
  }
  return read(SHAPE, data, '') as Copy;
}

export const copy: Copy = load();
