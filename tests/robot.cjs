// npm test           -> compare la version actuelle (dist/) avec la référence (tests/reference.json)
// npm run test:update -> enregistre la version actuelle comme nouvelle référence
// Le robot joue 30 parcours de 60 actions. Si un seul écran, texte ou donnée change, il le signale.
const fs = require('fs'), path = require('path');
const run = require('./monkey.cjs');
const DIST = path.join(__dirname, '..', 'dist');
const REF = path.join(__dirname, 'reference.json');
const update = process.argv.includes('--update');
const SEEDS = 30, STEPS = 60, PAR = 4;

(async () => {
  const results = {};
  const seeds = Array.from({ length: SEEDS }, (_, i) => i + 1);
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async (_, w) => {
    while (next < seeds.length) {
      const s = seeds[next++];
      results[s] = await run(DIST, s, STEPS, 5500 + s);
      process.stdout.write('.');
    }
  }));
  console.log();
  if (update || !fs.existsSync(REF)) {
    fs.writeFileSync(REF, JSON.stringify(results));
    console.log('Référence enregistrée (' + SEEDS + ' parcours).');
    return;
  }
  const ref = JSON.parse(fs.readFileSync(REF, 'utf8'));
  let bad = 0;
  for (const s of seeds) {
    const a = ref[s], b = results[s], issues = [];
    for (let i = 0; i < a.log.length; i++) {
      const x = a.log[i], y = b.log[i];
      if (!y || x.desc !== y.desc) { issues.push(`étape ${i} : le robot n'a plus fait la même action (${x.desc.slice(0, 40)})`); break; }
      if (x.txt !== y.txt) issues.push(`étape ${i} : texte affiché différent après « ${x.desc.slice(0, 40)} »`);
      else if (x.html !== y.html) issues.push(`étape ${i} : écran différent après « ${x.desc.slice(0, 40)} »`);
    }
    if (a.idb !== b.idb) issues.push('données enregistrées différentes');
    if (JSON.stringify(a.errs) !== JSON.stringify(b.errs)) issues.push('nouvelles erreurs : ' + JSON.stringify(b.errs).slice(0, 200));
    if (issues.length) { bad++; console.log(`parcours ${s} ❌ ` + issues.slice(0, 3).join(' ; ')); }
  }
  console.log(bad ? `\n${bad} parcours avec des différences. Si c'est voulu : npm run test:update` : '✅ Tout est identique à la référence.');
  process.exit(bad ? 1 : 0);
})();
