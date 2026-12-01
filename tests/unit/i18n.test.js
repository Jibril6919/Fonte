// Vérifie que chaque texte français affiché par l'appli a sa traduction anglaise.
// Si ce test échoue : ajoute la phrase dans src/i18n/locales/en.json
//   - "exact" pour une phrase fixe (les nombres s'écrivent {0}, {1}…)
//   - "pat" pour une phrase avec un morceau variable (nom, date…)
// Si la phrase n'est pas affichée (code, nom propre, mot identique en anglais),
// ajoute-la dans tests/unit/i18n-ignore.json.
import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { parse } from '@babel/parser';
import traverseMod from '@babel/traverse';
import { i18n } from '../../src/i18n/index.js';

const traverse = traverseMod.default || traverseMod;
const ROOT = path.resolve(__dirname, '../..');
const IGNORE = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n-ignore.json'), 'utf8')));

// mots qui trahissent une phrase en français
const FR =
  /[àâçéèêëîïôûùüÿœæÀÂÇÉÈÊË]|\b(le|la|les|des|du|un|une|de|ton|ta|tes|mon|ma|mes|et|ou|pour|avec|dans|sur|pas|est|à|au|aux|en|ce|cette|qui|que|plus|par|jour|jours|poids|Ajouter|Supprimer|Annuler|Valider|Enregistrer|Modifier|Retour|Fermer)\b/i;
// attributs JSX dont la valeur est affichée
const SHOWN_ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'label', 'sub', 'desc', 'hint'];

function sourceFiles(dir, out = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      if (!p.includes(path.sep + 'i18n')) sourceFiles(p, out);
    } else if (/\.(jsx?|tsx?)$/.test(f) && !/\.d\.ts$/.test(f) && f !== 'sw.js') out.push(p);
  }
  return out;
}

function shownTexts() {
  const found = new Map();
  const add = (s, file, line) => {
    s = s.replace(/\s+/g, ' ').trim();
    if (s && !found.has(s)) found.set(s, path.relative(ROOT, file) + ':' + line);
  };
  for (const file of sourceFiles(path.join(ROOT, 'src'))) {
    const ast = parse(fs.readFileSync(file, 'utf8'), {
      sourceType: 'module',
      plugins: ['jsx', 'typescript'],
      errorRecovery: true,
    });
    traverse(ast, {
      JSXText(p) {
        add(p.node.value, file, p.node.loc.start.line);
      },
      StringLiteral(p) {
        const par = p.parent;
        if (/Import|Export/.test(par.type) || par.type === 'MemberExpression') return;
        if (par.type === 'JSXAttribute' && !SHOWN_ATTRS.includes(par.name.name)) return;
        if (par.type === 'ObjectProperty' && par.key === p.node) return;
        add(p.node.value, file, p.node.loc.start.line);
      },
    });
  }
  return found;
}

describe('traduction anglaise', () => {
  it('chaque texte français affiché a sa traduction', () => {
    i18n.set('en', 'US');
    const missing = [];
    for (const [s, where] of shownTexts()) {
      if (s.length < 2 || !/[A-Za-zÀ-ÿ]{2}/.test(s) || !FR.test(s) || IGNORE.has(s)) continue;
      if (/=>|\$\{|function |select |insert /.test(s)) continue;
      if (/^[a-z0-9]+(-[a-z0-9]+)+$/.test(s)) continue; // identifiant (ex : « mon-coach »), pas un texte
      if (i18n.t(s) === s) missing.push(`${where}  «${s}»`);
    }
    expect(missing, 'Phrases sans traduction anglaise :\n' + missing.join('\n')).toEqual([]);
  });
});
