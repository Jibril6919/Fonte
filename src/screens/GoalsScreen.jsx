// Onglet Objectifs (module activable dans Réglages → Modules).
// Objectifs du jour ou de la semaine, différents les jours on (entraînement) et off (repos).
// Certains se cochent tout seuls : séance faite, diète respectée (calories notées), bilan rédigé.
import { useState } from 'react';
import {
  CheckIcon,
  ChevronRightIcon,
  FlameIcon,
  MinusIcon,
  PencilIcon,
  PlusIcon,
  XIcon,
} from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { ConfirmButton, Segmented, Toggle } from '../components/ui';
import { WEEKDAYS } from '../data/constants';
import { dateKey } from '../lib/stats';
import { capitalize } from '../lib/format';
import { locale } from '../i18n/index';
import {
  GOAL_TEMPLATES,
  addToLog,
  dayMode,
  dayScore,
  dietGapText,
  fmtQty,
  goalApplies,
  goalProgress,
  goalStreak,
  keyTime,
  newGoalId,
  setDayMode,
  weekKeys,
} from '../lib/goals';

const AUTO_TEXT = {
  session: 'Se coche quand tu termines une séance',
  diet: 'Se coche quand tes calories notées sont dans ta cible, à ±30 kcal',
  review: 'Se coche quand ton bilan de la semaine est rédigé',
};

function Sheet({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-[58] flex items-end justify-center"
      style={{ background: 'var(--overlay)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl p-5 pb-8 max-h-[88vh] overflow-y-auto"
        style={{ background: 'var(--surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="text-[17px] font-bold tracking-tight">{title}</div>
          <button onClick={onClose} className="p-1.5 sub" aria-label="Fermer">
            <XIcon size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div className="mb-4">
      <div className="lbl mb-1.5">{label}</div>
      {children}
      {hint && <div className="text-[11px] faint mt-1.5 leading-relaxed">{hint}</div>}
    </div>
  );
}

const num = (s) => {
  const n = parseFloat(String(s ?? '').replace(',', '.'));
  return n > 0 ? n : 0;
};

function GoalEditor({ goal, isNew, onSave, onDelete, onClose }) {
  const [g, setG] = useState({ ...goal });
  const [offOn, setOffOn] = useState(goal.targetOff > 0);
  const set = (patch) => setG((x) => ({ ...x, ...patch }));
  const isAuto = g.kind === 'auto';
  const canSave = g.name.trim().length > 0 && (g.kind === 'check' || num(g.target) > 0);
  const save = () => {
    const out = {
      ...g,
      name: g.name.trim(),
      icon: (g.icon || '').trim() || '✅',
      target:
        g.kind === 'check'
          ? g.period === 'week'
            ? Math.round(num(g.target)) || 1
            : 1
          : num(g.target),
      step: g.kind === 'qty' ? num(g.step) || 1 : undefined,
      targetOff:
        g.kind === 'qty' && g.period === 'day' && g.when === 'all' && offOn ? num(g.targetOff) : 0,
      when: g.period === 'week' ? 'all' : g.when,
    };
    if (out.auto === 'review') out.period = 'week';
    onSave(out);
  };
  return (
    <Sheet title={isNew ? 'Nouvel objectif' : 'Modifier l’objectif'} onClose={onClose}>
      <Field label="Nom">
        <div className="flex gap-2">
          <input
            value={g.icon || ''}
            onChange={(e) => set({ icon: e.target.value.slice(0, 4) })}
            className="tinput w-[56px] text-center"
            aria-label="Icône"
          />
          <input
            autoFocus={isNew && !g.name}
            value={g.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Ex : Étirements"
            className="tinput flex-1 min-w-0"
          />
        </div>
      </Field>
      {isAuto ? (
        <p className="text-[12px] acc mb-4 leading-relaxed">{AUTO_TEXT[g.auto]}</p>
      ) : (
        <Field label="Type">
          <Segmented
            options={[
              { v: 'check', l: 'Case à cocher' },
              { v: 'qty', l: 'Quantité' },
            ]}
            value={g.kind}
            onChange={(v) =>
              set({
                kind: v,
                target: v === 'qty' ? g.target || 1 : 1,
                unit: v === 'qty' ? g.unit : '',
              })
            }
          />
        </Field>
      )}
      {g.auto !== 'review' && (
        <Field label="Fréquence">
          <Segmented
            options={[
              { v: 'day', l: 'Chaque jour' },
              { v: 'week', l: 'Chaque semaine' },
            ]}
            value={g.period}
            onChange={(v) => set({ period: v })}
          />
        </Field>
      )}
      {g.period === 'day' && (
        <Field
          label="Quels jours"
          hint="Jour on = jour d’entraînement (séance prévue dans ton programme ou séance faite). Tu peux le changer à la main dans l’onglet."
        >
          <Segmented
            options={[
              { v: 'all', l: 'Tous' },
              { v: 'on', l: 'Jours on' },
              { v: 'off', l: 'Jours off' },
            ]}
            value={g.when || 'all'}
            onChange={(v) => set({ when: v })}
          />
        </Field>
      )}
      {(g.kind === 'qty' ||
        (g.kind === 'check' && g.period === 'week') ||
        (isAuto && g.period === 'week' && g.auto !== 'review')) && (
        <Field
          label={
            g.kind === 'check'
              ? 'Combien de fois par semaine'
              : isAuto
                ? g.auto === 'session'
                  ? 'Séances par semaine'
                  : 'Jours par semaine'
                : g.period === 'week'
                  ? 'Cible de la semaine'
                  : 'Cible par jour'
          }
          hint={
            g.kind === 'check'
              ? 'Ex : étirements 3 fois par semaine. Tu coches le jour où tu le fais.'
              : g.kind === 'qty' && g.period === 'week'
                ? 'Les quantités notées chaque jour s’additionnent sur la semaine. Ex : 50 km de vélo par semaine.'
                : null
          }
        >
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="decimal"
              value={g.target ?? ''}
              onChange={(e) => set({ target: e.target.value })}
              className="ninput data flex-1 min-w-0"
              aria-label="Cible"
            />
            {g.kind === 'qty' && (
              <input
                value={g.unit || ''}
                onChange={(e) => set({ unit: e.target.value.slice(0, 8) })}
                placeholder="Unité"
                className="tinput w-[96px]"
                aria-label="Unité"
              />
            )}
          </div>
        </Field>
      )}
      {g.kind === 'qty' && (
        <Field label="Ajout par appui sur + / −">
          <input
            type="number"
            inputMode="decimal"
            value={g.step ?? ''}
            onChange={(e) => set({ step: e.target.value })}
            className="ninput data w-full"
            aria-label="Ajout par appui"
          />
        </Field>
      )}
      {g.kind === 'qty' && g.period === 'day' && (g.when || 'all') === 'all' && (
        <div className="mb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-[13px]">Autre cible les jours off</div>
            <Toggle value={offOn} onChange={setOffOn} />
          </div>
          <div className="text-[11px] faint mt-1.5 leading-relaxed">
            La cible au-dessus vaut pour les jours on (entraînement). Active ceci pour en mettre une
            autre les jours off (repos). Ex : 3 L les jours on, 2,5 L les jours off.
          </div>
          {offOn && (
            <input
              type="number"
              inputMode="decimal"
              value={g.targetOff || ''}
              onChange={(e) => set({ targetOff: e.target.value })}
              placeholder="Cible jour off"
              className="ninput data w-full mt-2"
              aria-label="Cible jour off"
            />
          )}
        </div>
      )}
      <button
        onClick={save}
        disabled={!canSave}
        className="btn-ac w-full py-3.5 text-[15px]"
        style={{ opacity: canSave ? 1 : 0.5 }}
      >
        Enregistrer
      </button>
      {!isNew && (
        <div className="text-center mt-3">
          <ConfirmButton
            onConfirm={onDelete}
            className="text-[13px] faint py-2 px-4"
            label="Supprimer cet objectif ?"
          >
            Supprimer
          </ConfirmButton>
        </div>
      )}
    </Sheet>
  );
}

export function GoalsScreen({
  settings,
  setSettings,
  history,
  reviews,
  program,
  dietOk,
  dietGap,
  kcalAvailable,
  user,
  badges,
  setSpaceSwitcherOpen,
  onOpenWorkout,
  onOpenDiet,
  onOpenReview,
}) {
  const todayKey = dateKey(Date.now());
  const [selKey, setSelKey] = useState(todayKey);
  const [editing, setEditing] = useState(null); // { goal, isNew }
  const [picking, setPicking] = useState(false);
  const [manage, setManage] = useState(false);
  const [typing, setTyping] = useState(null); // { id, value }
  const goals = settings.goals || [];
  const log = settings.goalLog || {};
  const k = selKey > todayKey ? todayKey : selKey;
  const isToday = k === todayKey;

  const modeOf = (key) => dayMode(key, { log, history, program });
  const ctxOf = (key) => ({ k: key, mode: modeOf(key).mode, log, history, reviews, dietOk });
  const ctx = ctxOf(k);
  const dm = modeOf(k);
  const setLog = (fn) => setSettings((s) => ({ ...s, goalLog: fn(s.goalLog || {}) }));
  const setGoals = (fn) => setSettings((s) => ({ ...s, goals: fn(s.goals || []) }));

  const daily = goals.filter((g) => g.period !== 'week');
  const weekly = goals.filter((g) => g.period === 'week');
  const dailyNow = daily.filter((g) => goalApplies(g, dm.mode));
  const dailyOther = daily.filter((g) => !goalApplies(g, dm.mode));
  const streak = goals.length ? goalStreak(goals, ctxOf, todayKey) : 0;
  const score = dayScore(goals, ctx);
  const dayName = capitalize(
    new Date(keyTime(k)).toLocaleDateString(locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );

  const openAuto = (g) => {
    if (g.auto === 'session') onOpenWorkout();
    if (g.auto === 'diet') onOpenDiet();
    if (g.auto === 'review') onOpenReview();
  };

  // coche d'un objectif en quantité : met d'un coup la cible (ex : 10 000 pas) ; si c'est déjà
  // atteint, remet le jour à zéro. Par semaine : complète ce qui manque sur la semaine.
  const fillQty = (g, p) => {
    const todayVal = Number((log[k] && log[k].v && log[k].v[g.id]) || 0);
    setLog((l) =>
      p.done
        ? addToLog(l, k, g.id, 0, true)
        : addToLog(l, k, g.id, todayVal + (p.target - p.value), true),
    );
  };
  // sous « Respecter la diète » : ce qui reste à manger, ou de combien la cible est dépassée
  const dietText = () => {
    const gap = dietGap(k);
    return gap === null ? 'Automatique' : dietGapText(gap, isToday, locale());
  };
  const checkedOn = (g) => !!(log[k] && log[k].v && log[k].v[g.id] > 0);
  const row = (g) => {
    const p = goalProgress(g, ctx);
    const unit = g.unit || '';
    const sub =
      g.kind === 'qty'
        ? `${fmtQty(p.value, '', locale())} / ${fmtQty(p.target, unit, locale())}`
        : g.kind === 'auto'
          ? g.auto === 'diet' && !kcalAvailable
            ? 'Active Alimentation pour le suivi automatique'
            : g.auto === 'diet' && p.unknown
              ? 'Calories pas encore notées'
              : g.period === 'week' && g.auto !== 'review'
                ? `${p.value} / ${p.target}`
                : g.auto === 'diet'
                  ? dietText()
                  : 'Automatique'
          : g.period === 'week'
            ? p.target > 1
              ? `${p.value} / ${p.target} fois cette semaine`
              : 'Une fois dans la semaine'
            : null;
    const ratio = Math.min(1, p.target ? p.value / p.target : 0);
    return (
      <div key={g.id} className="card px-3.5 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() =>
              manage
                ? setEditing({ goal: g, isNew: false })
                : g.kind === 'auto'
                  ? openAuto(g)
                  : null
            }
            className="flex items-center gap-3 flex-1 min-w-0 text-left"
            disabled={!manage && g.kind !== 'auto'}
          >
            <span className="tile text-[18px]" style={{ background: 'var(--surface2)' }}>
              {g.icon || '✅'}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className="block text-[14.5px] font-semibold tracking-tight truncate"
                style={p.done && !manage ? { opacity: 0.6 } : undefined}
              >
                {g.name}
              </span>
              {sub && <span className="block text-[11.5px] sub mt-0.5 truncate">{sub}</span>}
            </span>
          </button>
          {manage ? (
            <button
              onClick={() => setEditing({ goal: g, isNew: false })}
              className="p-2 sub active-dim"
              aria-label="Modifier"
            >
              <PencilIcon size={16} />
            </button>
          ) : g.kind === 'check' ? (
            <button
              onClick={() => setLog((l) => addToLog(l, k, g.id, checkedOn(g) ? 0 : 1, true))}
              className="chk shrink-0"
              style={
                checkedOn(g)
                  ? { background: 'var(--ac)', borderColor: 'var(--ac)', color: 'var(--onac)' }
                  : {}
              }
              aria-label={checkedOn(g) ? 'Décocher' : 'Cocher'}
            >
              <CheckIcon size={16} strokeWidth={3} />
            </button>
          ) : g.kind === 'qty' ? (
            <button
              onClick={() => fillQty(g, p)}
              className="chk shrink-0"
              style={
                p.done
                  ? { background: 'var(--ac)', borderColor: 'var(--ac)', color: 'var(--onac)' }
                  : {}
              }
              aria-label={p.done ? 'Remettre à zéro' : 'Objectif atteint'}
            >
              <CheckIcon size={16} strokeWidth={3} />
            </button>
          ) : (
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={
                p.done
                  ? { background: 'var(--ac)', color: 'var(--onac)' }
                  : { border: '1.5px dashed var(--hairline2)', color: 'var(--faint)' }
              }
            >
              {p.done ? <CheckIcon size={16} strokeWidth={3} /> : <ChevronRightIcon size={15} />}
            </span>
          )}
        </div>
        {!manage && g.kind === 'qty' && (
          <div className="flex items-center gap-3 mt-2.5">
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setLog((l) => addToLog(l, k, g.id, -(g.step || 1)))}
                className="rest-btn"
                aria-label="Retirer"
              >
                <MinusIcon size={14} />
              </button>
              {typing && typing.id === g.id ? (
                <input
                  autoFocus
                  type="number"
                  inputMode="decimal"
                  value={typing.value}
                  onChange={(e) => setTyping({ id: g.id, value: e.target.value })}
                  onBlur={() => {
                    setLog((l) => addToLog(l, k, g.id, num(typing.value), true));
                    setTyping(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  className="ninput data w-[64px] text-[15px]"
                  aria-label="Quantité"
                />
              ) : (
                <button
                  onClick={() =>
                    setTyping({
                      id: g.id,
                      value: String((log[k] && log[k].v && log[k].v[g.id]) || ''),
                    })
                  }
                  className="data text-[17px] min-w-[44px] text-center tabular-nums"
                  aria-label="Saisir la quantité"
                >
                  {fmtQty(p.value, '', locale())}
                </button>
              )}
              <button
                onClick={() => setLog((l) => addToLog(l, k, g.id, g.step || 1))}
                className="rest-btn"
                style={{ background: 'var(--ac)', color: 'var(--onac)' }}
                aria-label="Ajouter"
              >
                <PlusIcon size={14} />
              </button>
            </div>
            <div
              className="h-1.5 rounded-full overflow-hidden flex-1"
              style={{ background: 'var(--surface2)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: Math.round(ratio * 100) + '%',
                  background: 'var(--ac)',
                  transition: 'width .25s ease',
                }}
              />
            </div>
          </div>
        )}
        {!manage && g.kind === 'check' && p.target > 1 && (
          <div className="flex mt-2.5">
            <div
              className="h-1.5 rounded-full overflow-hidden flex-1"
              style={{ background: 'var(--surface2)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: Math.round(ratio * 100) + '%',
                  background: 'var(--ac)',
                  transition: 'width .25s ease',
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  const wk = weekKeys(Date.now());

  return (
    <div className="pb-32">
      <ScreenHeader
        title="Objectifs"
        sub={dayName}
        onMenu={() => setSpaceSwitcherOpen(true)}
        badge={(badges.coaching || 0) + (badges.progs || 0)}
      />

      <div className="px-5">
        {/* la semaine : un rond par jour, rempli selon les objectifs atteints */}
        <div className="grid grid-cols-7 gap-1.5 mb-4">
          {wk.map((key, i) => {
            const future = key > todayKey;
            const s = future ? null : dayScore(goals, ctxOf(key));
            const sel = key === k;
            const r = s && s.total ? s.done / s.total : 0;
            return (
              <button
                key={key}
                disabled={future}
                onClick={() => setSelKey(key)}
                className="flex flex-col items-center gap-1 py-1.5 rounded-xl active-dim"
                style={{
                  background: sel ? 'var(--surface2)' : 'transparent',
                  opacity: future ? 0.35 : 1,
                }}
                aria-label={WEEKDAYS[i].l}
              >
                <span
                  className="text-[10.5px] font-semibold"
                  style={key === todayKey ? { color: 'var(--ac)' } : {}}
                >
                  {WEEKDAYS[i].s}
                </span>
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{
                    background:
                      s && s.all
                        ? 'var(--ac)'
                        : `conic-gradient(var(--ac) ${r * 360}deg, var(--surface2) 0)`,
                    color: 'var(--onac)',
                  }}
                >
                  {s && s.all ? (
                    <CheckIcon size={13} strokeWidth={3} />
                  ) : (
                    <span className="w-5 h-5 rounded-full" style={{ background: 'var(--bg)' }} />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* jour on / off */}
        <div className="card px-4 py-3 mb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[14px] font-semibold">{isToday ? "Aujourd'hui" : dayName}</div>
              <div className="text-[11px] sub mt-0.5">
                {dm.auto
                  ? dm.mode === 'on'
                    ? 'Jour on, choisi tout seul (séance prévue ou faite)'
                    : 'Jour off, choisi tout seul (pas de séance prévue)'
                  : 'Choisi à la main'}
              </div>
            </div>
            <Segmented
              options={[
                { v: 'on', l: 'Jour on' },
                { v: 'off', l: 'Jour off' },
              ]}
              value={dm.mode}
              onChange={(v) => setLog((l) => setDayMode(l, k, v))}
            />
          </div>
          {!dm.auto && (
            <button
              onClick={() => setLog((l) => setDayMode(l, k, null))}
              className="text-[11.5px] acc font-semibold mt-2"
            >
              Revenir au choix automatique
            </button>
          )}
        </div>

        {goals.length > 0 && !manage && (
          <div className="flex items-center justify-between mb-2">
            <span className="lbl">{isToday ? 'Objectifs du jour' : 'Objectifs de ce jour'}</span>
            <span className="text-[11px] sub flex items-center gap-2">
              {score.total > 0 && `${score.done} / ${score.total}`}
              {streak > 0 && (
                <span
                  className="font-semibold flex items-center gap-1"
                  style={{ color: '#E5A23D' }}
                >
                  <FlameIcon size={12} fill="currentColor" />
                  {`${streak} j`}
                </span>
              )}
            </span>
          </div>
        )}

        {goals.length === 0 ? (
          <div className="card px-4 py-6 text-center">
            <div className="text-[30px] leading-none mb-2">🎯</div>
            <div className="text-[15px] font-semibold">Aucun objectif pour l’instant</div>
            <p className="text-[12px] sub mt-1.5 leading-relaxed">
              Eau, pas, diète, séance, bilan… Choisis-les pour tes jours on et tes jours off.
            </p>
            <button onClick={() => setPicking(true)} className="btn-ac px-5 py-3 mt-4">
              Ajouter un objectif
            </button>
          </div>
        ) : manage ? (
          <>
            <div className="lbl mb-2">Mes objectifs</div>
            <div className="space-y-2">{goals.map(row)}</div>
          </>
        ) : (
          <>
            <div className="space-y-2">
              {dailyNow.map(row)}
              {dailyNow.length === 0 && (
                <p className="text-[12.5px] faint px-1 py-2">
                  Aucun objectif ne compte ce jour-là.
                </p>
              )}
            </div>
            {dailyOther.length > 0 && (
              <p className="text-[11px] faint mt-2 px-1 leading-relaxed">
                {dm.mode === 'on' ? 'Seulement les jours off : ' : 'Seulement les jours on : '}
                {dailyOther.map((g) => g.name).join(', ')}
              </p>
            )}
            {weekly.length > 0 && (
              <>
                <div className="lbl mt-6 mb-2">Cette semaine</div>
                <div className="space-y-2">{weekly.map(row)}</div>
              </>
            )}
          </>
        )}

        {goals.length > 0 && (
          <div className="flex gap-2 mt-6">
            {manage && (
              <button
                onClick={() => setPicking(true)}
                className="btn-ac flex-1 py-3 flex items-center justify-center gap-1.5"
              >
                <PlusIcon size={15} />
                {' Ajouter un objectif'}
              </button>
            )}
            <button
              onClick={() => setManage(!manage)}
              className={`card py-3 text-[13.5px] font-semibold active-dim ${manage ? 'px-5' : 'flex-1'}`}
            >
              {manage ? 'Terminé' : 'Gérer mes objectifs'}
            </button>
          </div>
        )}
      </div>

      {picking && (
        <Sheet title="Ajouter un objectif" onClose={() => setPicking(false)}>
          <div className="space-y-1.5">
            {[
              ...GOAL_TEMPLATES.filter((t) => t.tpl === 'custom'),
              ...GOAL_TEMPLATES.filter(
                (t) => t.tpl !== 'custom' && (t.tpl !== 'review' || settings.reviewsOn),
              ),
            ].map((t, i) => {
              const taken = t.tpl !== 'custom' && goals.some((g) => g.tpl === t.tpl);
              return (
                <button
                  key={t.tpl}
                  disabled={taken}
                  onClick={() => {
                    setPicking(false);
                    const { tpl, ...rest } = t;
                    setEditing({ goal: { ...rest, tpl, id: newGoalId() }, isNew: true });
                  }}
                  className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left active-dim ${i === 0 ? 'mb-3' : ''}`}
                  style={
                    t.tpl === 'custom'
                      ? { background: 'var(--hl-b)', border: '1.5px solid var(--ac)' }
                      : { background: 'var(--surface2)', opacity: taken ? 0.45 : 1 }
                  }
                >
                  <span className="text-[20px] w-7 text-center">{t.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold">
                      {t.tpl === 'custom' ? 'Créer mon propre objectif' : t.name}
                    </span>
                    <span className="block text-[11px] sub mt-0.5">
                      {t.kind === 'auto'
                        ? AUTO_TEXT[t.auto]
                        : t.kind === 'qty'
                          ? `${fmtQty(t.target, t.unit, locale())} par jour`
                          : 'Ton nom, ta cible, chaque jour ou chaque semaine'}
                    </span>
                  </span>
                  {taken ? (
                    <CheckIcon size={16} className="acc shrink-0" />
                  ) : (
                    <ChevronRightIcon size={16} className="faint shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </Sheet>
      )}

      {editing && (
        <GoalEditor
          goal={editing.goal}
          isNew={editing.isNew}
          onClose={() => setEditing(null)}
          onSave={(g) => {
            setGoals((list) =>
              editing.isNew ? [...list, g] : list.map((x) => (x.id === g.id ? g : x)),
            );
            setEditing(null);
          }}
          onDelete={() => {
            setGoals((list) => list.filter((x) => x.id !== editing.goal.id));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
