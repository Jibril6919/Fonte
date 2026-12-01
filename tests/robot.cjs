// Robot de test (Playwright) : 30 parcours de 60 clics, toujours les mêmes grâce à une graine.
//   npm test                 -> compare dist/ avec la référence tests/reference.json
//   npm run test:update      -> enregistre dist/ comme nouvelle référence
//   node tests/robot.cjs --compare dossierA dossierB [--seeds 15]
//                            -> compare deux builds entre eux (utilisé par GitHub Actions :
//                               version en ligne vs nouvelle version, sur la même machine)
//   ... --ui                 -> interface changée exprès (commit avec [ui]) : les textes et l'écran
//                               peuvent changer, mais le robot bloque toujours sur une NOUVELLE erreur
//                               JavaScript, et sur des données différentes tant qu'il a fait
//                               exactement les mêmes gestes dans les deux versions.
const fs = require('fs'), path = require('path');
const run = require('./monkey.cjs');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const SEEDS = +opt('--seeds', 30), STEPS = 60, PAR = +opt('--par', 4);
const UI = args.includes('--ui');
const REF = path.join(__dirname, 'reference.json');

async function runAll(dir, portBase) {
  const results = {};
  const seeds = Array.from({ length: SEEDS }, (_, i) => i + 1);
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => {
    while (next < seeds.length) {
      const s = seeds[next++];
      results[s] = await run(dir, s, STEPS, portBase + s);
      process.stdout.write('.');
    }
  }));
  console.log();
  return results;
}

function compare(ref, results) {
  let bad = 0, skipped = 0;
  for (const s of Object.keys(results)) {
    const a = ref[s], b = results[s], issues = [];
    if (!a) continue;
    let sameMoves = true;
    for (let i = 0; i < a.log.length; i++) {
      const x = a.log[i], y = b.log[i];
      if (!y || x.desc !== y.desc) {
        sameMoves = false;
        if (!UI) issues.push(`étape ${i} : le robot n'a plus fait la même action (${x.desc.slice(0, 40)})`);
        break;
      }
      if (UI) continue; // [ui] : textes et écran peuvent changer
      if (x.txt !== y.txt) issues.push(`étape ${i} : texte affiché différent après « ${x.desc.slice(0, 40)} »`);
      else if (x.html !== y.html) issues.push(`étape ${i} : écran différent après « ${x.desc.slice(0, 40)} »`);
    }
    // données : comparées tant que le robot a fait les mêmes gestes (sinon elles diffèrent forcément)
    if (sameMoves && a.idb !== b.idb) issues.push('données enregistrées différentes');
    if (UI && !sameMoves) skipped++;
    // erreurs : en mode [ui], seules les NOUVELLES erreurs comptent
    const newErrs = UI ? b.errs.filter((e) => !a.errs.includes(e)) : b.errs;
    if (UI ? newErrs.length : JSON.stringify(a.errs) !== JSON.stringify(b.errs)) issues.push('nouvelles erreurs : ' + JSON.stringify(newErrs).slice(0, 300));
    if (issues.length) { bad++; console.log(`parcours ${s} ❌ ` + issues.slice(0, 3).join(' ; ')); }
  }
  if (UI) console.log(`Mode [ui] : ${skipped} parcours ont pris un autre chemin (données non comparables), erreurs vérifiées partout.`);
  return bad;
}

(async () => {
  if (args.includes('--compare')) {
    const [A, B] = [opt('--compare'), args[args.indexOf('--compare') + 2]];
    console.log('Version de référence :', A);
    const ref = await runAll(path.resolve(A), 5500);
    console.log('Nouvelle version :', B);
    const res = await runAll(path.resolve(B), 5600);
    const bad = compare(ref, res);
    console.log(bad ? `\n${bad} parcours avec des différences.` : UI ? '✅ Aucune nouvelle erreur, et mêmes données partout où le robot a fait les mêmes gestes.' : '✅ La nouvelle version se comporte exactement comme l’ancienne.');
    process.exit(bad ? 1 : 0);
  }
  const results = await runAll(path.join(__dirname, '..', 'dist'), 5500);
  if (args.includes('--update') || !fs.existsSync(REF)) {
    fs.writeFileSync(REF, JSON.stringify(results));
    console.log('Référence enregistrée (' + SEEDS + ' parcours).');
    return;
  }
  const bad = compare(JSON.parse(fs.readFileSync(REF, 'utf8')), results);
  console.log(bad ? `\n${bad} parcours avec des différences. Si c'est voulu : npm run test:update` : '✅ Tout est identique à la référence.');
  process.exit(bad ? 1 : 0);
})();
