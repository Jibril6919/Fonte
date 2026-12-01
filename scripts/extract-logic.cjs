// Sort un groupe de fonctions de App (src/App.jsx) dans src/lib/<module>.js, sans changer le comportement.
//
//   node scripts/extract-logic.cjs <module> <fonction1,fonction2,…> [--dry]
//   ex : node scripts/extract-logic.cjs cloudSync pullCloudData,pushCloudData,backupNow
//
// Le module exporte make<Module>(get) qui recrée ces fonctions. App fait, là où était la 1re fonction :
//   let { pullCloudData, pushCloudData, … } = makeCloudSync(() => ({ user, setSyncStatus, … }));
// get() renvoie les variables de App dont les fonctions ont besoin ; chaque fonction l'appelle au
// moment où elle s'exécute (clic, effet…), exactement comme avant où elle lisait ces variables à ce
// moment-là. Comme avant, les fonctions sont recréées à chaque affichage de App.
// L'outil refuse si une fonction du groupe est appelée pendant l'affichage (avant que toutes les
// variables existent), si une variable utilisée est réassignée, ou si une fonction appelle un hook.
const fs = require('fs');
const path = require('path');
const { parse } = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const [modName, list, ...flags] = process.argv.slice(2);
if (!modName || !list) {
  console.error('Usage : node scripts/extract-logic.cjs <module> <f1,f2,…> [--dry]');
  process.exit(1);
}
const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'src/App.jsx');
const code = fs.readFileSync(APP, 'utf8');
const ast = parse(code, { sourceType: 'module', plugins: ['jsx'] });
const fail = (m) => {
  console.error('❌ ' + m);
  process.exit(1);
};
let app;
traverse(ast, {
  FunctionDeclaration(p) {
    if (p.node.id && p.node.id.name === 'App') app = p;
  },
});
const body = app.get('body.body');
const stmtIndex = (p) => body.findIndex((s) => s === p || p.findParent((x) => x === s));
const names = list
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const group = new Set(names);
const members = [];
for (const n of names) {
  const b = app.scope.getBinding(n);
  if (!b || b.scope !== app.scope) fail(`${n} : pas une variable de App`);
  if (!b.path.isVariableDeclarator() || b.path.parentPath.node.declarations.length !== 1)
    fail(`${n} : déclaration non gérée`);
  const init = b.path.get('init');
  if (!init.node || !/Function/.test(init.node.type)) fail(`${n} : pas une fonction`);
  if (b.constantViolations.length) fail(`${n} est réassignée`);
  members.push({ n, b, init, stmt: b.path.parentPath, idx: stmtIndex(b.path) });
}
members.sort((a, b) => a.idx - b.idx);
const insertIdx = members[0].idx;

const deps = new Map();
const imports = new Map();
const problems = [];
for (const m of members) {
  m.deps = new Set();
  m.init.traverse({
    'ReferencedIdentifier|JSXIdentifier'(p) {
      if (p.isJSXIdentifier()) {
        if (p.parentPath.isJSXAttribute() || p.parentPath.isJSXClosingElement()) return;
        if (p.parentPath.isJSXMemberExpression() && p.parentPath.node.property === p.node) return;
        if (/^[a-z]/.test(p.node.name) && !p.parentPath.isJSXMemberExpression()) return;
      }
      const name = p.node.name;
      const b = p.scope.getBinding(name);
      if (!b) return;
      if (b.scope === app.scope) {
        if (!group.has(name)) {
          deps.set(name, b);
          m.deps.add(name);
        }
      } else if (b.kind === 'module') imports.set(name, b.path.parentPath.node);
    },
    CallExpression(p) {
      const c = p.node.callee;
      if (c.type === 'Identifier' && /^use[A-Z]/.test(c.name))
        problems.push(`${m.n} appelle ${c.name}()`);
    },
  });
}
for (const [name, b] of deps) {
  for (const v of b.constantViolations) {
    if (members.some((m) => v.findParent((x) => x === m.init)))
      problems.push(`modifie directement ${name}`);
    else if (b.kind !== 'hoisted') problems.push(`${name} est réassignée`);
  }
}
// aucune fonction du groupe ne doit être appelée pendant l'affichage : chaque usage hors du groupe
// doit être dans une autre fonction (gestionnaire de clic, effet…), pas directement dans App
for (const m of members) {
  for (const r of m.b.referencePaths) {
    if (members.some((x) => r.findParent((y) => y === x.init))) continue;
    const fn = r.getFunctionParent();
    const called = r.parentPath.isCallExpression() && r.parentPath.node.callee === r.node;
    // passer la fonction à un écran ou un bouton (onClick={f}) est sans risque : seul un APPEL
    // direct pendant l'affichage lirait les variables trop tôt
    if (!fn || fn === app) {
      if (called)
        problems.push(`${m.n} est appelée pendant l'affichage (ligne ${r.node.loc.start.line})`);
    }
    if (fn && fn !== app) {
      // une fonction de App appelée pendant l'affichage qui l'utiliserait : on vérifie qu'elle n'est
      // pas elle-même appelée directement dans App
      let top = fn;
      while (top.getFunctionParent() && top.getFunctionParent() !== app)
        top = top.getFunctionParent();
      const decl = top.parentPath.isVariableDeclarator() ? top.parentPath : null;
      if (decl && decl.parentPath.parentPath === app.get('body')) {
        const tb = app.scope.getBinding(decl.node.id.name);
        if (
          tb &&
          tb.referencePaths.some(
            (rr) =>
              rr.getFunctionParent() === app && rr.parentPath.isCallExpression({ callee: rr.node }),
          )
        )
          problems.push(`${m.n} passe par ${decl.node.id.name}(), appelée pendant l'affichage`);
      }
    }
  }
}
if (problems.length) fail('extraction refusée :\n  ' + [...new Set(problems)].join('\n  '));

// --- module ---
const rel = (src) =>
  src.startsWith('./') ? '../' + src.slice(2) : src.startsWith('../') ? '../' + src : src;
const byDecl = new Map();
for (const [name, decl] of imports) {
  if (!byDecl.has(decl)) byDecl.set(decl, new Set());
  byDecl.get(decl).add(name);
}
const importLines = [];
for (const [decl, used] of byDecl) {
  const parts = [];
  const def = decl.specifiers.find(
    (s) => s.type === 'ImportDefaultSpecifier' && used.has(s.local.name),
  );
  const ns = decl.specifiers.find(
    (s) => s.type === 'ImportNamespaceSpecifier' && used.has(s.local.name),
  );
  const named = decl.specifiers.filter(
    (s) => s.type === 'ImportSpecifier' && used.has(s.local.name),
  );
  if (def) parts.push(def.local.name);
  if (ns) parts.push('* as ' + ns.local.name);
  if (named.length)
    parts.push(
      '{ ' +
        named
          .map((s) =>
            s.imported.name === s.local.name
              ? s.local.name
              : `${s.imported.name} as ${s.local.name}`,
          )
          .join(', ') +
        ' }',
    );
  const src = rel(decl.source.value).replace(/^\.\.\/lib\//, './');
  importLines.push(`import ${parts.join(', ')} from '${src}';`);
}
const depNames = [...deps.keys()].sort((a, b) => a.localeCompare(b));
const fnName = 'make' + modName[0].toUpperCase() + modName.slice(1);
const fnTexts = members.map((m) => {
  const f = m.init.node;
  const head = m.deps.size ? `const { ${[...m.deps].sort().join(', ')} } = get();` : '';
  let text;
  if (!head) text = code.slice(f.start, f.end);
  else if (f.body.type === 'BlockStatement')
    text =
      code.slice(f.start, f.body.start + 1) + `\n    ${head}` + code.slice(f.body.start + 1, f.end);
  else
    text =
      code.slice(f.start, f.body.start) +
      `{\n    ${head}\n    return (${code.slice(f.body.start, f.body.end)});\n  }` +
      code.slice(f.body.end, f.end);
  return `  let ${m.n} = ${text};`;
});
const file =
  `// Logique sortie de App.jsx par scripts/extract-logic.cjs : même comportement qu'avant.\n` +
  `// ${fnName}(deps) recrée ces fonctions à chaque affichage de App, avec les valeurs du moment.\n` +
  (importLines.length ? importLines.join('\n') + '\n' : '') +
  `\nexport function ${fnName}(get) {\n${fnTexts.join('\n')}\n  return { ${names.join(', ')} };\n}\n`;

// --- App ---
const call = `let { ${names.join(', ')} } = ${fnName}(() => ({ ${depNames.join(', ')} }));\n  `;
const edits = members.map((m) => ({ start: m.stmt.node.start, end: m.stmt.node.end, text: '' }));
edits.push({ start: body[insertIdx].node.start, end: body[insertIdx].node.start, text: call });
edits.sort((a, b) => b.start - a.start || (a.text ? 1 : -1)); // même endroit : supprimer d'abord, insérer ensuite
let out = code;
for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
const lastImport = ast.program.body.filter((n) => n.type === 'ImportDeclaration').pop();
out =
  out.slice(0, lastImport.end) +
  `\nimport { ${fnName} } from './lib/${modName}';` +
  out.slice(lastImport.end);

const lines = fnTexts.join('\n').split('\n').length;
console.log(
  `${names.length} fonctions -> src/lib/${modName}.js : ${lines} lignes, ${depNames.length} variables de App reçues`,
);
if (flags.includes('--dry')) {
  console.log('reçoit :', depNames.join(', '));
  process.exit(0);
}
fs.writeFileSync(path.join(ROOT, 'src/lib', modName + '.js'), file);
fs.writeFileSync(APP, out);
