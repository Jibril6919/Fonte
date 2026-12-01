import { useState } from 'react';
import { ChevronRightIcon, HeartPulseIcon, TimerIcon } from 'lucide-react';
import { EquipmentPicker } from './EquipmentPicker';
import { MusclePicker } from './MusclePicker';
import { Segmented } from './ui';
import {
  CARDIO_TYPES,
  DEFAULT_EQUIPMENT,
  DEFAULT_MUSCLES,
  cardioTypeLabel,
  cleanName,
  equipLabel,
  norm,
  uid,
} from '../data/catalog';

export function CreateExerciseForm({
  initialName = '',
  exercises = [],
  muscles = DEFAULT_MUSCLES,
  onAddMuscle,
  onUseExisting,
  extra = null,
  onCreate,
  onCancel,
  equips = DEFAULT_EQUIPMENT,
  onAddEquip,
}) {
  let [d, g] = useState(initialName);
  let [h, b] = useState('strength');
  let [L, T] = useState('pecs');
  let [M, D] = useState('barre');
  let [j, S] = useState('tapis');
  let y = exercises.find((E) =>
    norm(E.name) !== norm(d)
      ? false
      : h === 'strength' && (E.kind === 'strength' || E.kind == null)
        ? (E.equip || 'autre') === M
        : true,
  );
  let I = () => {
    if (!!d.trim() && !y) {
      onCreate({
        id: uid(),
        name: cleanName(d),
        kind: h,
        muscle: h === 'cardio' ? null : L,
        equip: h === 'strength' ? M : null,
        cardioType: h === 'cardio' ? j : null,
      });
    }
  };
  return (
    <div className="card p-4 space-y-3.5">
      <input
        autoFocus={!initialName}
        value={d}
        onChange={(E) => g(E.target.value)}
        placeholder="Nom de l'exercice"
        className="tinput w-full"
      />
      {y && (
        <div>
          <p className="text-[12px] sub mb-2">
            {y.kind === 'strength'
              ? 'Existe déjà avec ce matériel — change le matériel ci-dessous, ou :'
              : 'Cet exercice existe déjà :'}
          </p>
          <button
            onClick={() => onUseExisting && onUseExisting(y)}
            className="w-full flex items-center justify-between rounded-xl px-3.5 py-3 text-left active-dim"
            style={{
              background: 'var(--surface2)',
              boxShadow: 'inset 0 0 0 1.5px var(--ac)',
            }}
          >
            <div className="min-w-0 pr-2">
              <div className="text-[14.5px] font-medium truncate flex items-center gap-1.5">
                {y.kind === 'cardio' && <HeartPulseIcon size={12} className="acc shrink-0" />}
                {y.kind === 'timed' && <TimerIcon size={12} className="acc shrink-0" />}
                {y.name}
              </div>
              <div className="text-[10.5px] faint mt-0.5">
                {y.kind === 'cardio'
                  ? cardioTypeLabel(y.cardioType)
                  : y.kind === 'timed'
                    ? 'Durée'
                    : `${
                        (
                          muscles.find((E) => E.id === y.muscle) || {
                            l: 'Autre',
                          }
                        ).l
                      } \xB7 ${equipLabel(y.equip)}`}
              </div>
            </div>
            <span className="text-[12px] acc font-medium flex items-center gap-0.5 shrink-0">
              {onUseExisting ? 'Utiliser' : 'Ouvrir'} <ChevronRightIcon size={13} />
            </span>
          </button>
        </div>
      )}
      <>
        <Segmented
          options={[
            {
              v: 'strength',
              l: 'Muscu',
            },
            {
              v: 'cardio',
              l: 'Cardio',
            },
            {
              v: 'timed',
              l: 'Durée',
            },
          ]}
          value={h}
          onChange={b}
        />
        {h === 'strength' ? (
          <>
            <div>
              <div className="lbl mb-1.5">Muscle</div>
              <MusclePicker muscles={muscles} value={L} onChange={T} onAddMuscle={onAddMuscle} />
            </div>
            <div>
              <div className="lbl mb-1.5">Matériel</div>
              <EquipmentPicker equips={equips} value={M} onChange={D} onAdd={onAddEquip} />
            </div>
          </>
        ) : h === 'cardio' ? (
          <div>
            <div className="lbl mb-1.5">Appareil</div>
            <div className="flex flex-wrap gap-1.5">
              {CARDIO_TYPES.map((E) => (
                <button
                  key={E.id}
                  onClick={() => S(E.id)}
                  className="pill"
                  style={
                    j === E.id
                      ? {
                          background: 'var(--ac)',
                          color: 'var(--onac)',
                        }
                      : undefined
                  }
                >
                  {E.l}
                </button>
              ))}
            </div>
            <p className="text-[11px] faint mt-2">
              Tapis : temps (min/sec), vitesse, pente · Escalier : temps et vitesse.
            </p>
          </div>
        ) : (
          <div>
            <div className="lbl mb-1.5">Muscle (optionnel)</div>
            <MusclePicker muscles={muscles} value={L} onChange={T} onAddMuscle={onAddMuscle} />
            <p className="text-[11px] faint mt-2">
              Exercice chronométré (gainage, suspension, isométrie…). Chaque bloc se saisit en
              minutes et secondes.
            </p>
          </div>
        )}
        {typeof extra == 'function' ? extra(h) : extra}
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onCancel} className="text-[13px] sub px-3 py-2">
            Annuler
          </button>
          <button
            onClick={I}
            disabled={!d.trim() || !!y}
            className="btn-ac px-5 py-2.5 disabled:opacity-40"
          >
            Créer
          </button>
        </div>
      </>
    </div>
  );
}
