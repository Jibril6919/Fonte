// Renomme des variables de App (src/App.jsx) partout où elles servent, sans changer le comportement :
// dans App, dans les écrans de src/screens/ qui les reçoivent en props, et sur les balises <Ecran x={x}>.
//
//   node scripts/rename-vars.cjs scripts/renames.json [--dry]
//   renames.json : { "ancienNom": "nouveauNom", … }
//
// Sécurité : l'outil ne remplace que les vrais usages de la variable (analyse du code, pas un
// « chercher-remplacer » de texte), garde la mise en forme, et refuse un nouveau nom déjà utilisé
// dans le fichier (il pourrait cacher une autre variable).
const fs = require('fs');
const path = require('path');
const { parse } = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const [mapFile, ...flags] = process.argv.slice(2);
if (!mapFile) {
  console.error('Usage : node scripts/rename-vars.cjs <renames.json> [--dry]');
  process.exit(1);
}
const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'src/App.jsx');
const SCREENS = path.join(ROOT, 'src/screens');
const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const errors = [];

const parseFile = (file) => {
  const code = fs.readFileSync(file, 'utf8');
  return { file, code, ast: parse(code, { sourceType: 'module', plugins: ['jsx'] }), edits: [] };
};
// tous les noms présents dans un fichier (variables, appels, balises…)
const namesIn = (ast) => {
  const s = new Set();
  traverse(ast, {
    Identifier(p) {
      s.add(p.node.name);
    },
    JSXIdentifier(p) {
      s.add(p.node.name);
    },
  });
  return s;
};
// remplace un identifiant ; « { x } » (raccourci d'objet) devient « { x: nouveau } » pour garder la clé
const renameNode = (f, p, node, to, keepKey) => {
  const parent = p && p.parent;
  if (
    keepKey &&
    parent &&
    parent.type === 'ObjectProperty' &&
    parent.shorthand &&
    parent.value === node
  ) {
    f.edits.push({ start: node.start, end: node.end, text: `${node.name}: ${to}` });
  } else {
    f.edits.push({ start: node.start, end: node.end, text: to });
  }
};

const app = parseFile(APP);
const appNames = namesIn(app.ast);
let appFn = null;
traverse(app.ast, {
  FunctionDeclaration(p) {
    if (p.node.id && p.node.id.name === 'App') appFn = p;
  },
});
const screens = fs
  .readdirSync(SCREENS)
  .filter((f) => f.endsWith('.jsx'))
  .map((f) => parseFile(path.join(SCREENS, f)));
const screenByComp = new Map(); // NomDuComposant -> fichier
for (const s of screens) {
  s.names = namesIn(s.ast);
  traverse(s.ast, {
    ExportNamedDeclaration(p) {
      const d = p.node.declaration;
      if (d && d.type === 'FunctionDeclaration') {
        screenByComp.set(d.id.name, s);
        s.fnPath = p.get('declaration');
      }
    },
  });
}

for (const [from, to] of Object.entries(map)) {
  if (!/^[A-Za-z_$][\w$]*$/.test(to)) {
    errors.push(`${from} -> « ${to} » : nom invalide`);
    continue;
  }
  const b = appFn.scope.getBinding(from);
  if (!b || b.scope !== appFn.scope) {
    errors.push(`${from} : pas une variable de App`);
    continue;
  }
  if (appNames.has(to)) {
    errors.push(`${from} -> ${to} : « ${to} » existe déjà dans App.jsx`);
    continue;
  }
  // 1) App : déclaration, usages, modifications
  renameNode(app, b.path, b.identifier, to, false);
  for (const r of b.referencePaths) {
    const attr =
      r.parentPath.isJSXExpressionContainer() && r.parentPath.parentPath.isJSXAttribute()
        ? r.parentPath.parentPath
        : null;
    // <Ecran from={from}> : la prop change de nom aussi
    if (attr && attr.node.name.name === from) {
      const el = attr.parentPath.node.name;
      const scr = el.type === 'JSXIdentifier' && screenByComp.get(el.name);
      if (scr) {
        app.edits.push({ start: attr.node.name.start, end: attr.node.name.end, text: to });
        const param = scr.fnPath.node.params[0];
        const prop =
          param && param.type === 'ObjectPattern'
            ? param.properties.find((q) => q.key && q.key.name === from)
            : null;
        if (!prop) {
          errors.push(`${from} : prop introuvable dans ${path.basename(scr.file)}`);
          continue;
        }
        if (scr.names.has(to)) {
          errors.push(`${from} -> ${to} : « ${to} » existe déjà dans ${path.basename(scr.file)}`);
          continue;
        }
        if (!scr.done) scr.done = new Set();
        if (!scr.done.has(from)) {
          scr.done.add(from);
          const sb = scr.fnPath.scope.getBinding(from);
          scr.edits.push({ start: prop.start, end: prop.end, text: to });
          for (const rr of sb.referencePaths) renameNode(scr, rr, rr.node, to, true);
          for (const v of sb.constantViolations) errors.push(`${from} : modifié dans ${scr.file}`);
        }
      }
    }
    renameNode(app, r, r.node, to, true);
  }
  for (const v of b.constantViolations) {
    if (v.isAssignmentExpression() && v.node.left.type === 'Identifier') {
      app.edits.push({ start: v.node.left.start, end: v.node.left.end, text: to });
    } else if (v.isUpdateExpression()) {
      app.edits.push({ start: v.node.argument.start, end: v.node.argument.end, text: to });
    } else if (v.node !== b.path.node) {
      errors.push(`${from} : modification non gérée (${v.type})`);
    }
  }
}

if (errors.length) {
  console.error('❌ Rien n’a été modifié :\n  ' + errors.join('\n  '));
  process.exit(1);
}
const apply = (f) => {
  // enlever les doublons exacts, vérifier qu'aucune modification n'en chevauche une autre
  const seen = new Set();
  const edits = f.edits
    .filter((e) => {
      const k = e.start + ':' + e.end;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => b.start - a.start);
  for (let i = 1; i < edits.length; i++)
    if (edits[i].end > edits[i - 1].start)
      throw new Error('modifications qui se chevauchent dans ' + f.file);
  let out = f.code;
  for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return { out, n: edits.length };
};
let total = 0;
for (const f of [app, ...screens]) {
  if (!f.edits.length) continue;
  const { out, n } = apply(f);
  total += n;
  if (!flags.includes('--dry')) fs.writeFileSync(f.file, out);
}
console.log(`✅ ${Object.keys(map).length} variables renommées (${total} endroits modifiés)`);
