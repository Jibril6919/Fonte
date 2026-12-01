// Sort un écran de src/App.jsx dans son propre fichier src/screens/<Nom>.jsx, sans changer son comportement.
//
//   node scripts/extract-screen.cjs <variable> <NomDuComposant> [--dry]
//   ex : node scripts/extract-screen.cjs fL SettingsScreen
//   node scripts/extract-screen.cjs <variable> <NomDuComposant> --assign <n>
//   ex : node scripts/extract-screen.cjs Pl ProgramsListScreen --assign 4
//        -> 4e « Pl = (…JSX…) » (écran construit dans un if) : remplacé sur place,
//           ses variables locales au bloc deviennent aussi des props
//
// Ce que fait l'outil :
//   1. trouve « let <variable> = (…JSX…) » dans App ;
//   2. liste toutes les variables de App que ce JSX utilise -> elles deviennent les props du composant ;
//      les imports utilisés sont recopiés dans le nouveau fichier (chemins corrigés) ;
//   3. remplace la déclaration par « let <variable> = <NomDuComposant a={a} b={b} … /> »,
//      placée juste avant le premier endroit où l'écran sert (toutes ses variables existent alors).
// Il refuse (et explique pourquoi) si l'écran appelle un hook, ou modifie directement une variable de App
// (« x = … » au lieu de setX(…)) : le déplacer changerait le comportement.
const fs = require('fs');
const path = require('path');
const { parse } = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const [varName, compName, ...flags] = process.argv.slice(2);
const assignN = flags.includes('--assign') ? +flags[flags.indexOf('--assign') + 1] : 0;
if (!varName || !compName) {
  console.error('Usage : node scripts/extract-screen.cjs <variable> <NomDuComposant> [--dry]');
  process.exit(1);
}
const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'src/App.jsx');
const OUT_DIR = path.join(ROOT, 'src/screens');
const code = fs.readFileSync(APP, 'utf8');
const ast = parse(code, { sourceType: 'module', plugins: ['jsx'] });
const fail = (msg) => {
  console.error('❌ ' + msg);
  process.exit(1);
};

let appPath = null;
let declPath = null;
traverse(ast, {
  FunctionDeclaration(p) {
    if (p.node.id && p.node.id.name === 'App' && p.parentPath.isExportNamedDeclaration())
      appPath = p;
  },
});
if (!appPath) fail('fonction App introuvable');
const appScope = appPath.scope;
const appBody = appPath.get('body.body');
let declIndex = -1;
appBody.forEach((st, i) => {
  if (!st.isVariableDeclaration()) return;
  st.get('declarations').forEach((d) => {
    if (d.node.id.type === 'Identifier' && d.node.id.name === varName) {
      declPath = d;
      declIndex = i;
    }
  });
});
const binding = appScope.getBinding(varName);
let assignPath = null;
if (assignN) {
  const list = binding.constantViolations.filter(
    (v) =>
      v.isAssignmentExpression() && v.node.operator === '=' && v.parentPath.isExpressionStatement(),
  );
  assignPath = list[assignN - 1];
  if (!assignPath)
    fail(`${assignN}e affectation « ${varName} = … » introuvable (${list.length} trouvées)`);
} else {
  if (!declPath) fail(`« let ${varName} = … » introuvable au premier niveau de App`);
  if (declPath.parentPath.node.declarations.length !== 1) fail('déclaration multiple, non gérée');
  if (binding.constantViolations.length) fail(`${varName} est réassignée ailleurs`);
}

// --- variables utilisées par l'écran ---
const initPath = assignN ? assignPath.get('right') : declPath.get('init');
// portées entre l'écran et App (blocs if…) : leurs variables deviennent aussi des props
const between = new Set();
for (let sc = initPath.scope; sc && sc !== appScope; sc = sc.parent) between.add(sc);
const props = new Map(); // nom -> binding
const imports = new Map(); // nom -> ImportDeclaration
const problems = [];
initPath.traverse({
  'ReferencedIdentifier|JSXIdentifier'(p) {
    let name;
    if (p.isJSXIdentifier()) {
      // <Composant …> ou <obj.Composant> : seul le premier nom compte
      if (p.parentPath.isJSXMemberExpression() && p.parentPath.node.property === p.node) return;
      if (p.parentPath.isJSXAttribute()) return;
      if (p.parentPath.isJSXClosingElement()) return;
      name = p.node.name;
      if (/^[a-z]/.test(name) && !p.parentPath.isJSXMemberExpression()) return; // balise HTML
    } else {
      name = p.node.name;
    }
    const b = p.scope.getBinding(name);
    if (!b) return; // global (Math, window…)
    if (b.scope === appScope || between.has(b.scope)) props.set(name, b);
    else if (b.kind === 'module') imports.set(name, b.path.parentPath.node);
  },
  CallExpression(p) {
    const c = p.node.callee;
    if (c.type === 'Identifier' && /^use[A-Z]/.test(c.name))
      problems.push(`appelle le hook ${c.name}()`);
  },
});
// variables de App modifiées directement dans l'écran
for (const [name, b] of props) {
  for (const v of b.constantViolations) {
    if (v.findParent((x) => x === initPath)) problems.push(`modifie directement ${name}`);
  }
}
if (props.has('key') || props.has('ref')) problems.push('une variable s’appelle key ou ref');
if (problems.length) fail('extraction refusée : ' + [...new Set(problems)].join(' ; '));

if (assignN) {
  const late = [];
  for (const [name, b] of props) {
    if (b.kind === 'hoisted') continue;
    if (b.path.node.start >= assignPath.node.start) late.push(name);
    for (const v of b.constantViolations) {
      if (
        v.node.start > b.path.node.start &&
        v.node.start < assignPath.node.start &&
        b.scope !== appScope
      )
        late.push(name + ' (réassignée avant)');
    }
  }
  if (late.length) fail('variables pas encore prêtes à cet endroit : ' + late.join(', '));
}
// --- où créer l'écran : juste avant sa première utilisation ---
const refStmtIndex = (ref) => appBody.findIndex((st) => ref.findParent((x) => x === st));
const uses = binding.referencePaths.map(refStmtIndex).filter((i) => i >= 0);
if (!uses.length) fail(`${varName} n'est jamais utilisée`);
const insertAt = assignN ? Infinity : Math.min(...uses);
// toutes les variables utilisées doivent exister à cet endroit (sinon : erreur « avant initialisation »)
const late = [];
for (const [name, b] of assignN ? [] : props) {
  if (b.kind === 'hoisted') continue; // function x() {} : disponible partout
  const i = appBody.findIndex((st) => b.path.findParent((x) => x === st) || b.path === st);
  if (i >= insertAt) late.push(name);
  for (const v of b.constantViolations) {
    const j = refStmtIndex(v);
    if (j > declIndex && j < insertAt) late.push(name + ' (réassignée entre-temps)');
  }
}
if (late.length) fail('variables pas encore prêtes au moment de l’affichage : ' + late.join(', '));

// --- nouveau fichier ---
const names = [...props.keys()].sort((a, b) => a.localeCompare(b));
const rel = (src) =>
  src.startsWith('./') ? '../' + src.slice(2) : src.startsWith('../') ? '../' + src : src;
const byDecl = new Map();
for (const [name, decl] of imports) {
  if (!byDecl.has(decl)) byDecl.set(decl, new Set());
  byDecl.get(decl).add(name);
}
const importLines = [];
for (const [decl, used] of byDecl) {
  const def = decl.specifiers.filter(
    (s) => s.type === 'ImportDefaultSpecifier' && used.has(s.local.name),
  );
  const ns = decl.specifiers.filter(
    (s) => s.type === 'ImportNamespaceSpecifier' && used.has(s.local.name),
  );
  const named = decl.specifiers.filter(
    (s) => s.type === 'ImportSpecifier' && used.has(s.local.name),
  );
  const parts = [];
  if (def.length) parts.push(def[0].local.name);
  if (ns.length) parts.push('* as ' + ns[0].local.name);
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
  importLines.push(`import ${parts.join(', ')} from '${rel(decl.source.value)}';`);
}
const init = initPath.node;
const body = code.slice(init.start, init.end);
const fileText =
  `// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.\n` +
  `// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).\n` +
  importLines.join('\n') +
  `\n\nexport function ${compName}({ ${names.join(', ')} }) {\n  return (\n${body}\n  );\n}\n`;

// --- App.jsx modifié ---
const element = `<${compName} ${names.map((n) => `${n}={${n}}`).join(' ')} />`;
let out = code;
let edits;
if (assignN) {
  edits = [{ start: init.start, end: init.end, text: element }];
} else {
  const declStmt = appBody[declIndex].node;
  const target = appBody[insertAt].node;
  // insérer la nouvelle déclaration avant la 1re utilisation (on travaille de la fin vers le début)
  edits = [
    { start: target.start, end: target.start, text: `let ${varName} = ${element};\n  ` },
    { start: declStmt.start, end: declStmt.end, text: '' },
  ].sort((a, b) => b.start - a.start);
}
for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
// 2) import du nouvel écran
const lastImport = ast.program.body.filter((n) => n.type === 'ImportDeclaration').pop();
const importLine = `\nimport { ${compName} } from './screens/${compName}';`;
const posImp = lastImport.end;
// la position de lastImport n'a pas bougé (les modifications sont toutes après)
out = out.slice(0, posImp) + importLine + out.slice(posImp);

console.log(
  `${varName} -> src/screens/${compName}.jsx : ${body.split('\n').length} lignes, ${names.length} props, ${importLines.length} imports`,
);
if (flags.includes('--dry')) {
  console.log('props :', names.join(', '));
  process.exit(0);
}
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, compName + '.jsx'), fileText);
fs.writeFileSync(APP, out);
