// Écran sorti de App.jsx par scripts/extract-screen.cjs : même rendu qu'avant.
// Les props sont les variables de App dont l'écran a besoin (noms d'origine, à renommer petit à petit).
import { ScreenHeader } from '../components/ScreenHeader';
import { locale } from '../i18n/index';
import { formatDayMonth } from '../lib/format';

export function NutritionScreen({
  setSpaceSwitcherOpen,
  setNutritionPageOpen,
  badges,
  settings,
  calorieTarget,
  user,
  myCoach,
  zzAllMeals,
  zzSetAllMeals,
  zzSetMeal,
}) {
  let o = settings.dietPlan || {};
  let u = o.meals || [];
  let c = u.reduce((m, x) => m + (parseFloat(x.kcal) || 0), 0);
  let p = o.byCoach && myCoach ? myCoach.username : null;
  return (
    <div className="pb-32">
      <ScreenHeader
        title="Nutrition"
        sub={p ? `Plan de @${p}` : 'Ton plan alimentaire'}
        onMenu={user || settings.goalsOn ? () => setSpaceSwitcherOpen(true) : null}
        badge={badges.coaching + (settings.goalsOn ? badges.progs || 0 : 0)}
      />
      <div className="px-5">
        {calorieTarget && (
          <>
            <div className="lbl mb-2">Besoins</div>
            <div className="card p-4 mb-6 text-center">
              <div className="text-[10.5px] sub">
                {calorieTarget.scenario === 'cut'
                  ? 'Sèche'
                  : calorieTarget.scenario === 'bulk'
                    ? 'Prise de masse'
                    : 'Maintien'}
                {' · '}
                {calorieTarget.diet.l}
              </div>
              <div className="data text-[38px] leading-none mt-1">
                {calorieTarget.target.toLocaleString(locale())}{' '}
                <span className="text-[13px] sub font-normal">kcal / j</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3.5">
                {[
                  ['#9B8CFF', calorieTarget.prot, 'Protéines'],
                  ['#E0B455', calorieTarget.carb, 'Glucides'],
                  ['#5FC48E', calorieTarget.fat, 'Lipides'],
                ].map(([m, x, w]) => (
                  <div
                    key={w}
                    className="rounded-xl py-2.5"
                    style={{
                      background: 'var(--surface2)',
                      boxShadow: 'inset 0 1px 0 var(--plaqueHi)',
                    }}
                  >
                    <div
                      className="data text-[18px]"
                      style={{
                        color: m,
                      }}
                    >
                      {x}
                      {' g'}
                    </div>
                    <div className="text-[10px] sub">{w}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        <div className="flex items-center justify-between mb-2">
          <span className="lbl">Mes repas</span>
          {c > 0 && (
            <span className="text-[11px] sub">
              <span
                className="data text-[13px]"
                style={{
                  color:
                    calorieTarget && Math.abs(c - calorieTarget.target) > 150
                      ? '#E5A23D'
                      : 'var(--text)',
                }}
              >
                {c.toLocaleString(locale())}
              </span>
              {calorieTarget ? ` / ${calorieTarget.target.toLocaleString(locale())} kcal` : ' kcal'}
            </span>
          )}
        </div>
        {u.length === 0 ? (
          <p className="text-[13px] faint py-3">
            Aucun plan de repas. Ton coach peut t'en préparer un.
          </p>
        ) : (
          <div className="space-y-2.5 mb-6">
            {(zzAllMeals ? u : u.slice(0, 4)).map((zm, zi) => (
              <button
                key={zm.id || zi}
                onClick={() => zzSetMeal(zm)}
                className="card p-4 w-full text-left active-dim block"
              >
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <span className="text-[14.5px] font-semibold tracking-tight">
                    {zm.name || `Repas ${zi + 1}`}
                  </span>
                  {zm.kcal ? (
                    <span className="data text-[16px] acc shrink-0">
                      {zm.kcal} <span className="text-[10px] sub font-normal">kcal</span>
                    </span>
                  ) : null}
                </div>
                {zm.note ? (
                  <p
                    className="text-[12.5px] sub leading-relaxed"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {zm.note}
                  </p>
                ) : (
                  <p className="text-[12px] faint">Aucun détail.</p>
                )}
                {zm.note && zm.note.length > 80 ? (
                  <span className="text-[11px] acc font-medium inline-block mt-1.5">
                    Voir le détail
                  </span>
                ) : null}
              </button>
            ))}
            {u.length > 4 ? (
              <button
                onClick={() => zzSetAllMeals((zo) => !zo)}
                className="w-full text-[12.5px] acc font-medium py-2.5"
              >
                {zzAllMeals ? 'Réduire la liste' : `Voir les ${u.length - 4} autres repas`}
              </button>
            ) : null}
          </div>
        )}
        {p && (
          <p className="text-[10.5px] faint leading-relaxed">
            Plan préparé par @{p}
            {o.updatedAt ? ` \xB7 mis \xE0 jour le ${formatDayMonth(o.updatedAt)}` : ''}. Lui seul
            peut le modifier.
          </p>
        )}
        <button
          onClick={() => setNutritionPageOpen(true)}
          className="w-full text-[12.5px] acc font-medium py-3 mt-2"
        >
          Voir le détail des macros
        </button>
      </div>
    </div>
  );
}
