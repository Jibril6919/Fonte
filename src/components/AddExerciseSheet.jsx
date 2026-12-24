import { useMemo, useState } from 'react';
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartPulseIcon,
  PlusIcon,
  RepeatIcon,
  SearchIcon,
  TimerIcon,
} from 'lucide-react';
import { CreateExerciseForm } from './CreateExerciseForm';
import { RotationEditor } from './RotationEditor';
import {
  DEFAULT_EQUIPMENT,
  DEFAULT_MUSCLES,
  cardioTypeLabel,
  equipLabel,
  norm,
} from '../data/catalog';
import { currentLang, i18n } from '../i18n/index';

export function AddExerciseSheet({
  exercises,
  muscles = DEFAULT_MUSCLES,
  onAddMuscle,
  showRpe = false,
  onPick,
  onCreateRotation,
  onCancel,
  equips = DEFAULT_EQUIPMENT,
  onAddEquip,
  multi = false,
  recent = [],
}) {
  // plusieurs exercices à la fois (séance, programme) : la liste s'ouvre tout de suite
  let home = multi ? 'pick' : null;
  let [f, d] = useState(home);
  let [g, h] = useState('');
  let [b, L] = useState('');
  let [T, M] = useState('3');
  let [D, j] = useState('');
  let [S, y] = useState('');
  let [I, E] = useState('');
  let [z, V] = useState(null);
  let [W, J] = useState(null);
  let [zzSel, zzSetSel] = useState([]);
  let ne = useMemo(() => {
    let O = norm(b);
    let le = (it) =>
      !z ||
      (z === 'cardio'
        ? it.kind === 'cardio'
        : it.kind !== 'cardio' && (it.muscle || 'autre') === z);
    if (!O) {
      if (z) {
        return exercises
          .filter(le)
          .sort((it, Y) => i18n.t(it.name).localeCompare(i18n.t(Y.name), currentLang))
          .slice(0, 400);
      } else {
        return exercises
          .slice()
          .sort((it, Y) => i18n.t(it.name).localeCompare(i18n.t(Y.name), currentLang))
          .slice(0, 400);
      }
    }
    let he = [];
    let $e = [];
    exercises.forEach((it) => {
      if (!le(it)) {
        return;
      }
      let Y = norm(it.name);
      let Y2 = currentLang === 'fr' ? '' : norm(i18n.t(it.name));
      if (Y.startsWith(O) || (Y2 && Y2.startsWith(O))) {
        he.push(it);
      } else if (Y.includes(O) || (Y2 && Y2.includes(O))) {
        $e.push(it);
      }
    });
    return [...he, ...$e].slice(0, 40);
  }, [b, exercises, z]);
  let ae = exercises.some(
    (O) => norm(O.name) === norm(b) && O.kind !== 'strength' && O.kind != null,
  );
  let ue = (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs sub">Séries</span>
      <input
        type="number"
        inputMode="numeric"
        value={T}
        onChange={(O) => M(O.target.value)}
        className="ninput data w-12"
        style={{
          fontSize: 14,
          height: 36,
        }}
      />
      <span className="text-xs sub ml-1">Reps</span>
      <input
        type="number"
        inputMode="numeric"
        value={D}
        onChange={(O) => j(O.target.value)}
        placeholder="8"
        className="ninput data w-11"
        style={{
          fontSize: 14,
          height: 36,
        }}
      />
      <span className="text-xs faint">–</span>
      <input
        type="number"
        inputMode="numeric"
        value={S}
        onChange={(O) => y(O.target.value)}
        placeholder="12"
        className="ninput data w-11"
        style={{
          fontSize: 14,
          height: 36,
        }}
      />
      {showRpe && (
        <>
          <span className="text-xs sub ml-1">RPE</span>
          <input
            type="text"
            inputMode="decimal"
            value={I}
            onChange={(O) => {
              let le = O.target.value.replace(',', '.').replace(/[^0-9.]/g, '');
              let he = parseFloat(le);
              if (!isNaN(he) && he > 10) {
                le = '10';
              }
              E(le);
            }}
            placeholder="—"
            className="ninput data w-11"
            style={{
              fontSize: 14,
              height: 36,
            }}
          />
        </>
      )}
    </div>
  );
  if (f === 'rotation') {
    return (
      <div className="card p-4">
        <RotationEditor
          equips={equips}
          onAddEquip={onAddEquip}
          exercises={exercises}
          muscles={muscles}
          onCreateExo={(O) => onCreateRotation && onCreateRotation(O, 'lib')}
          onCreate={(O) => {
            if (onCreateRotation) {
              onCreateRotation(O, 'rotation');
            }
          }}
          onCancel={() => d(home)}
        />
      </div>
    );
  }
  if (f === 'create') {
    return (
      <CreateExerciseForm
        equips={equips}
        onAddEquip={onAddEquip}
        initialName={g}
        exercises={exercises}
        muscles={muscles}
        onAddMuscle={onAddMuscle}
        onCreate={(O) =>
          onPick(O, O.kind === 'cardio' ? 1 : Math.max(1, parseInt(T) || 3), true, {
            repLo: D,
            repHi: S,
            rpe: I,
          })
        }
        onUseExisting={(O) =>
          onPick(O, O.kind === 'cardio' ? 1 : Math.max(1, parseInt(T) || 3), false, {
            repLo: D,
            repHi: S,
            rpe: I,
          })
        }
        onCancel={() => d(home)}
        extra={(O) => (O === 'strength' ? ue : null)}
      />
    );
  }
  if (f === 'pick' && W) {
    let O = W.kind === 'cardio';
    let le = W.kind === 'timed';
    return (
      <div className="card p-4 space-y-3">
        <div className="flex items-center gap-1 -ml-2">
          <button onClick={() => J(null)} className="sub p-1.5" aria-label="Retour">
            <ChevronLeftIcon size={16} />
          </button>
          <span className="text-[14px] font-semibold tracking-tight">Ajouter cet exercice</span>
        </div>
        <div
          className="rounded-xl px-3.5 py-3"
          style={{
            background: 'var(--surface2)',
          }}
        >
          <div className="text-[15px] font-semibold tracking-tight flex items-center gap-1.5">
            {O && <HeartPulseIcon size={13} className="acc" />}
            {le && <TimerIcon size={13} className="acc" />}
            {W.name}
          </div>
          <div className="text-[11px] faint mt-0.5">
            {O
              ? cardioTypeLabel(W.cardioType)
              : le
                ? 'Durée'
                : `${
                    (
                      muscles.find((he) => he.id === W.muscle) || {
                        l: 'Autre',
                      }
                    ).l
                  } \xB7 ${equipLabel(W.equip)}`}
          </div>
        </div>
        {!O && !le && (
          <>
            <div>
              <div className="lbl mb-1.5">Nombre de séries</div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[1, 2, 3, 4, 5, 6].map((he) => (
                  <button
                    key={he}
                    onClick={() => M(String(he))}
                    className="w-9 h-9 rounded-xl data text-[16px] flex items-center justify-center"
                    style={
                      (parseInt(T) || 3) === he
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }
                        : {
                            background: 'var(--surface2)',
                            color: 'var(--sub)',
                          }
                    }
                  >
                    {he}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="lbl mb-1.5">Objectif de reps (optionnel)</div>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="number"
                  inputMode="numeric"
                  value={D}
                  onChange={(he) => j(he.target.value)}
                  placeholder="8"
                  className="ninput data w-12"
                  style={{
                    fontSize: 15,
                    height: 38,
                  }}
                />
                <span className="text-xs faint">–</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={S}
                  onChange={(he) => y(he.target.value)}
                  placeholder="12"
                  className="ninput data w-12"
                  style={{
                    fontSize: 15,
                    height: 38,
                  }}
                />
                {showRpe && (
                  <>
                    <span className="text-xs sub ml-1">RPE</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={I}
                      onChange={(he) => {
                        let $e = he.target.value.replace(',', '.').replace(/[^0-9.]/g, '');
                        let it = parseFloat($e);
                        if (!isNaN(it) && it > 10) {
                          $e = '10';
                        }
                        E($e);
                      }}
                      placeholder="—"
                      className="ninput data w-12"
                      style={{
                        fontSize: 15,
                        height: 38,
                      }}
                    />
                  </>
                )}
              </div>
            </div>
          </>
        )}
        {O && (
          <p className="text-[12px] faint">La durée et la vitesse se règlent pendant la séance.</p>
        )}
        {le && <p className="text-[12px] faint">La durée se règle pendant la séance.</p>}
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => J(null)}
            className="flex-1 py-3 rounded-xl text-[14px] sub"
            style={{
              background: 'var(--surface2)',
            }}
          >
            Annuler
          </button>
          <button
            onClick={() =>
              onPick(W, O || le ? 1 : Math.max(1, parseInt(T) || 3), false, {
                repLo: D,
                repHi: S,
                rpe: I,
              })
            }
            className="btn-ac flex-[2] py-3"
          >
            Ajouter
          </button>
        </div>
      </div>
    );
  }
  let zzRL = !b.trim() && !z ? (recent || []).slice(0, 8) : [];
  let zzRow = (O, kp) => {
    let on = multi && zzSel.some((q) => q.id === O.id);
    return (
      <button
        key={kp + O.id}
        onClick={() => {
          if (multi) {
            zzSetSel((q) =>
              q.some((x) => x.id === O.id) ? q.filter((x) => x.id !== O.id) : [...q, O],
            );
            return;
          }
          if (O.kind === 'rotation') {
            onPick(O, 3, false, null);
            return;
          }
          J(O);
          M(O.kind === 'cardio' ? '1' : '3');
          j('');
          y('');
          E('');
        }}
        aria-pressed={multi ? on : undefined}
        className="w-full flex items-center justify-between py-2.5 hl-b text-left active-dim"
      >
        <div className="min-w-0 pr-2">
          <div className="text-[14px] truncate flex items-center gap-1.5">
            {O.kind === 'cardio' && <HeartPulseIcon size={12} className="acc shrink-0" />}
            {O.kind === 'timed' && <TimerIcon size={12} className="acc shrink-0" />}
            {O.kind === 'rotation' && <RepeatIcon size={12} className="acc shrink-0" />}
            {O.name}
          </div>
          <div className="text-[12px] sub">
            {O.kind === 'cardio'
              ? cardioTypeLabel(O.cardioType)
              : O.kind === 'timed'
                ? 'Durée'
                : O.kind === 'rotation'
                  ? `Roulement \xB7 ${
                      (
                        muscles.find((le) => le.id === O.muscle) || {
                          l: 'Autre',
                        }
                      ).l
                    } \xB7 ${(O.items || []).length} exos`
                  : `${
                      (
                        muscles.find((le) => le.id === O.muscle) || {
                          l: 'Autre',
                        }
                      ).l
                    } \xB7 ${equipLabel(O.equip)}`}
          </div>
        </div>
        {multi ? (
          <span
            className="rounded-full flex items-center justify-center shrink-0"
            style={
              on
                ? {
                    width: 24,
                    height: 24,
                    background: 'var(--ac)',
                    color: 'var(--onac)',
                  }
                : {
                    width: 24,
                    height: 24,
                    border: '1.5px solid var(--hairline2)',
                  }
            }
          >
            {on && <CheckIcon size={14} strokeWidth={3} />}
          </span>
        ) : (
          <PlusIcon size={15} className="acc shrink-0" />
        )}
      </button>
    );
  };
  let zzAddSel = () => {
    let k = Math.max(1, parseInt(T) || 3);
    let L2 = zzSel.slice();
    zzSetSel([]);
    L2.forEach((O) => {
      if (O.kind === 'rotation') {
        onPick(O, 3, false, null);
      } else {
        onPick(O, O.kind === 'cardio' || O.kind === 'timed' ? 1 : k, false, null);
      }
    });
  };
  if (f === 'pick') {
    return (
      <div
        className="fixed inset-0 z-[70] flex flex-col"
        style={{
          background: 'var(--bg)',
        }}
      >
        <div
          className="safe-top px-4 pb-2.5"
          style={{
            borderBottom: '1px solid var(--hairline)',
            paddingTop: 12,
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => {
                zzSetSel([]);
                if (multi) {
                  onCancel();
                } else {
                  d(null);
                }
              }}
              className="text-[14px] sub py-1 pr-2 flex items-center gap-0.5 -ml-1"
            >
              <ChevronLeftIcon size={16} />
              Retour
            </button>
            <span className="text-[15px] font-semibold tracking-tight">
              {multi ? 'Ajouter des exercices' : 'Exercice existant'}
            </span>
            <button
              onClick={() => {
                h(b.trim());
                d('create');
              }}
              className="text-[14px] font-medium acc py-1 pl-2"
            >
              Créer
            </button>
          </div>
          <div className="relative">
            <SearchIcon size={15} className="faint absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              autoFocus={!multi}
              value={b}
              onChange={(O) => L(O.target.value)}
              placeholder="Rechercher un exercice…"
              className="tinput w-full"
              style={{
                paddingLeft: 38,
              }}
            />
          </div>
          <div
            className="flex gap-1.5 overflow-x-auto pb-0.5 -mx-4 px-4"
            style={{
              scrollbarWidth: 'none',
              WebkitOverflowScrolling: 'touch',
              marginTop: 10,
            }}
          >
            <button
              onClick={() => V(null)}
              className="pill shrink-0"
              style={
                z
                  ? undefined
                  : {
                      background: 'var(--ac)',
                      color: 'var(--onac)',
                    }
              }
            >
              Tous
            </button>
            {muscles
              .filter((O) => O.id !== 'autre')
              .map((O) => (
                <button
                  key={O.id}
                  onClick={() => V(z === O.id ? null : O.id)}
                  className="pill shrink-0"
                  style={
                    z === O.id
                      ? {
                          background: 'var(--ac)',
                          color: 'var(--onac)',
                        }
                      : undefined
                  }
                >
                  {O.l}
                </button>
              ))}
            <button
              onClick={() => V(z === 'cardio' ? null : 'cardio')}
              className="pill shrink-0"
              style={
                z === 'cardio'
                  ? {
                      background: 'var(--ac)',
                      color: 'var(--onac)',
                    }
                  : undefined
              }
            >
              Cardio
            </button>
          </div>
        </div>
        <div
          className="flex-1 overflow-y-auto px-4"
          style={{
            paddingBottom: multi && zzSel.length ? 170 : 40,
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {onCreateRotation && !b.trim() && !z && (
            <button
              onClick={() => d('rotation')}
              className="w-full flex items-center gap-2.5 py-3.5 hl-b text-left text-[14px] font-medium active-dim"
            >
              <RepeatIcon size={16} className="acc shrink-0" />
              <span className="flex-1">Créer un roulement</span>
              <ChevronRightIcon size={16} className="sub shrink-0" />
            </button>
          )}
          {zzRL.length > 0 && (
            <>
              <div className="lbl mt-4 mb-1">Récents</div>
              {zzRL.map((O) => zzRow(O, 'r'))}
            </>
          )}
          {!b.trim() && (
            <div className="lbl mt-4 mb-1">
              {z
                ? z === 'cardio'
                  ? 'Cardio'
                  : (
                      muscles.find((q) => q.id === z) || {
                        l: '',
                      }
                    ).l
                : 'Tous les exercices'}
            </div>
          )}
          {b.trim() && (
            <div
              style={{
                height: 8,
              }}
            />
          )}
          {ne.map((O) => zzRow(O, 'a'))}
          {(b.trim() || z) && ne.length === 0 && (
            <p className="text-[12px] faint py-2">Aucun exercice ne correspond.</p>
          )}
          {b.trim() && !ae && (
            <button
              onClick={() => {
                h(b.trim());
                d('create');
              }}
              className="w-full text-left text-[14px] font-medium acc py-1.5"
            >
              {'+ Créer « '}
              {b.trim()}
              {' »'}
            </button>
          )}
        </div>
        {multi && zzSel.length > 0 && (
          <div
            className="fixed left-0 right-0 bottom-0 px-4 pt-3"
            style={{
              zIndex: 71,
              background: 'var(--surface)',
              borderTop: '1px solid var(--hairline)',
              paddingBottom: 'calc(env(safe-area-inset-bottom) + 14px)',
            }}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[12px] sub">Séries par exercice</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((he) => (
                  <button
                    key={he}
                    onClick={() => M(String(he))}
                    aria-label={'Séries : ' + he}
                    className="w-9 h-9 rounded-xl data text-[16px] flex items-center justify-center"
                    style={
                      (parseInt(T) || 3) === he
                        ? {
                            background: 'var(--ac)',
                            color: 'var(--onac)',
                          }
                        : {
                            background: 'var(--surface2)',
                            color: 'var(--sub)',
                          }
                    }
                  >
                    {he}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={zzAddSel} className="btn-ac w-full py-3.5">
              Ajouter ({zzSel.length})
            </button>
          </div>
        )}
      </div>
    );
  } else {
    return (
      <div className="card p-4 space-y-2.5">
        {multi && (
          <div className="text-[15px] font-semibold tracking-tight pb-0.5">Ajouter un exercice</div>
        )}
        <button
          onClick={() => d('pick')}
          className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 active-dim"
          style={{
            background: 'var(--surface2)',
          }}
        >
          <span className="flex items-center gap-2.5 text-[14px]">
            <SearchIcon size={16} className="acc" />
            {' Choisir un exercice existant'}
          </span>
          <ChevronRightIcon size={16} className="faint" />
        </button>
        <button
          onClick={() => {
            h('');
            d('create');
          }}
          className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 active-dim"
          style={{
            background: 'var(--surface2)',
          }}
        >
          <span className="flex items-center gap-2.5 text-[14px]">
            <PlusIcon size={16} className="acc" />
            {' Créer un exercice'}
          </span>
          <ChevronRightIcon size={16} className="faint" />
        </button>
        {onCreateRotation && (
          <button
            onClick={() => d('rotation')}
            className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 active-dim"
            style={{
              background: 'var(--surface2)',
            }}
          >
            <span className="flex items-center gap-2.5 text-[14px]">
              <RepeatIcon size={16} className="acc" />
              {' Créer un roulement'}
            </span>
            <ChevronRightIcon size={16} className="faint" />
          </button>
        )}
        <div className="text-center pt-0.5">
          <button onClick={onCancel} className="text-[13px] sub px-3 py-1.5">
            {multi ? 'Annuler' : 'Fermer'}
          </button>
        </div>
      </div>
    );
  }
}
