// Shared by the compliance audits (legal, licenses, marketing): what an evidence register must hold, and the routes of a build.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './project.mjs';
import { walk } from './cli.mjs';

// A register is a Markdown file of the project: it exists, names every heading and holds no placeholder.
// rule: prefix of the rule names; what: the register in words; headings: text it must contain, in any case
export function registerFindings(file, { rule, what, headings = [], placeholders = ['TBD'] }) {
  const full = path.resolve(ROOT, file);
  if (!fs.existsSync(full))
    return [{ where: file, rule: `${rule}-missing`, detail: `required ${what} is missing` }];
  const text = fs.readFileSync(full, 'utf8').toUpperCase();
  return [
    ...headings
      .filter((heading) => !text.includes(heading.toUpperCase()))
      .map((heading) => ({
        where: file,
        rule: `${rule}-incomplete`,
        detail: `${heading} evidence is missing`,
      })),
    ...placeholders
      .filter((marker) => new RegExp(`\\b${marker}\\b`).test(text))
      .map((marker) => ({
        where: file,
        rule: `${rule}-placeholder`,
        detail: `${marker} remains in the ${what}`,
      })),
  ];
}

// '/privacy', 'privacy/' and '/privacy/' are one route
export const normalRoute = (route) => {
  const bare = String(route).replace(/^\/+|\/+$/g, '');
  return bare ? `/${bare}/` : '/';
};

export const routesOf = (out) =>
  fs.existsSync(out)
    ? walk(out)
        .filter((file) => path.basename(file) === 'index.html')
        .map((file) => normalRoute(path.relative(out, path.dirname(file)).replace(/\\/g, '/')))
    : [];
