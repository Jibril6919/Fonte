import { useMemo, useState } from 'react';
import { PlusIcon, RepeatIcon, XIcon } from 'lucide-react';
import { EquipmentPicker } from './EquipmentPicker';
import { Segmented } from './ui';
import {
  DEFAULT_EQUIPMENT,
  DEFAULT_MUSCLES,
  cleanName,
  equipLabel,
  norm,
  uid,
} from '../data/catalog';
import { currentLang, i18n } from '../i18n/index';

export function RotationEditor({
  exercises = [],
  muscles = DEFAULT_MUSCLES,
  onCreateExo,
  onCreate,
  onCancel,
  equips = DEFAULT_EQUIPMENT,
  onAddEquip,
}) {
  let [l, i] = useState('');
  let [f, d] = useState('triceps');
  let [g, h] = useState([]);
  let [b, L] = useState(false);
  let [T, M] = useState('');
  let [D, j] = useState(false);
  let [S, y] = useState('');
  let [I, E] = useState('strength');
  let [z, V] = useState('barre');
  let W = exercises.find((Y) => norm(Y.name) === norm(l));
  let J = useMemo(() => {
    let Y = new Set(g.map((tt) => norm(tt.name) + '|' + (tt.equip || '')));
    let je = norm(T);
    return exercises
      .filter(
        (tt) =>
          tt.kind !== 'cardio' &&
          tt.kind !== 'rotation' &&
          (tt.muscle || 'autre') === f &&
          !Y.has(norm(tt.name) + '|' + (tt.equip || '')),
      )
      .filter(
        (tt) =>
          !je ||
          norm(tt.name).includes(je) ||
          (currentLang !== 'fr' && norm(i18n.t(tt.name)).includes(je)),
      )
      .sort((tt, Ls) => i18n.t(tt.name).localeCompare(i18n.t(Ls.name), currentLang))
      .slice(0, 30);
  }, [exercises, f, g, T]);
  let ne = (Y) => {
    h((je) => [
      ...je,
      {
        name: Y.name,
        exId: Y.id || null,
        kind: Y.kind || 'strength',
        equip: Y.equip || null,
      },
    ]);
    L(false);
    M('');
  };
  let ae = (Y) => h((je) => je.filter((tt, Ls) => Ls !== Y));
  let ue = exercises.find((Y) =>
    norm(Y.name) !== norm(S)
      ? false
      : I === 'strength' && (Y.kind === 'strength' || Y.kind == null)
        ? (Y.equip || 'autre') === z
        : true,
  );
  let O = g.some(
    (Y) =>
      norm(Y.name) === norm(S) &&
      (I !== 'strength' || (Y.kind || 'strength') !== 'strength' || (Y.equip || 'autre') === z),
  );
  let le = () => {
    y(T.trim());
    E('strength');
    V('barre');
    j(true);
  };
  let he = () => {
    let Y = cleanName(S);
    if (!Y || ue || O) {
      return;
    }
    let je = {
      id: uid(),
      name: Y,
      kind: I,
      muscle: f,
      equip: I === 'strength' ? z : null,
      cardioType: null,
    };
    if (onCreateExo) {
      onCreateExo(je);
    }
    h((tt) => [
      ...tt,
      {
        name: je.name,
        exId: je.id,
        kind: je.kind,
        equip: je.equip,
      },
    ]);
    j(false);
    L(false);
    M('');
    y('');
  };
  let $e = l.trim() && !W && g.length >= 2;
  let it = () => {
    if ($e) {
      onCreate({
        id: uid(),
        name: cleanName(l),
        kind: 'rotation',
        muscle: f,
        equip: null,
        cardioType: null,
        items: g,
        rotIndex: 0,
      });
    }
  };
  return (
    <div className="card p-4 space-y-3.5">
      <div className="flex items-center gap-2">
        <RepeatIcon size={16} className="acc shrink-0" />
        <input
          autoFocus
          value={l}
          onChange={(Y) => i(Y.target.value)}
          placeholder="Nom du roulement (ex. Triceps roulement)"
          className="tinput flex-1"
          style={{
            minWidth: 0,
          }}
        />
      </div>
      {W && (
        <p
          className="text-[11px]"
          style={{
            color: '#E5484D',
          }}
        >
          Un exercice porte déjà ce nom.
        </p>
      )}
      <div>
        <div className="lbl mb-1.5">Muscle ciblé</div>
        <div className="flex flex-wrap gap-1.5">
          {muscles
            .filter((Y) => Y.id !== 'autre')
            .map((Y) => (
              <button
                key={Y.id}
                onClick={() => {
                  d(Y.id);
                  h([]);
                }}
                className="pill"
                style={
                  f === Y.id
                    ? {
                        background: 'var(--ac)',
                        color: 'var(--onac)',
                      }
                    : undefined
                }
              >
                {Y.l}
              </button>
            ))}
        </div>
        <p className="text-[11px] faint mt-2 leading-relaxed">
          Tous les exercices du roulement doivent cibler ce muscle. Leur nature (barre, poulie…)
          peut varier.
        </p>
      </div>
      <div>
        <div className="lbl mb-1.5">Exercices en rotation ({g.length})</div>
        {g.length > 0 && (
          <div className="space-y-1.5 mb-2">
            {g.map((Y, je) => (
              <div
                key={je}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                style={{
                  background: 'var(--surface2)',
                }}
              >
                <span className="data text-[15px] acc w-5 text-center">{je + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] truncate">{Y.name}</div>
                  {Y.kind === 'strength' && Y.equip && Y.equip !== 'autre' && (
                    <div className="text-[10px] faint">{equipLabel(Y.equip)}</div>
                  )}
                </div>
                <button onClick={() => ae(je)} className="faint p-1">
                  <XIcon size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
        {b ? (
          <div
            className="rounded-xl p-2.5"
            style={{
              background: 'var(--surface2)',
            }}
          >
            {D ? (
              <div className="space-y-2.5">
                <div className="lbl">
                  {'Nouvel exercice · '}
                  {
                    (
                      muscles.find((Y) => Y.id === f) || {
                        l: '',
                      }
                    ).l
                  }
                </div>
                <input
                  autoFocus
                  value={S}
                  onChange={(Y) => y(Y.target.value)}
                  placeholder="Nom de l'exercice"
                  className="tinput w-full"
                />
                <div>
                  <div className="lbl mb-1.5">Type</div>
                  <Segmented
                    options={[
                      {
                        v: 'strength',
                        l: 'Muscu',
                      },
                      {
                        v: 'timed',
                        l: 'Durée',
                      },
                    ]}
                    value={I}
                    onChange={E}
                  />
                </div>
                {I === 'strength' && (
                  <div>
                    <div className="lbl mb-1.5">Matériel</div>
                    <EquipmentPicker equips={equips} value={z} onChange={V} onAdd={onAddEquip} />
                  </div>
                )}
                {ue && (
                  <p
                    className="text-[11px]"
                    style={{
                      color: '#E5484D',
                    }}
                  >
                    Un exercice identique existe déjà — ajoute-le depuis la liste, ou change le
                    matériel.
                  </p>
                )}
                {!ue && O && (
                  <p
                    className="text-[11px]"
                    style={{
                      color: '#E5484D',
                    }}
                  >
                    Déjà dans ce roulement.
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <button onClick={() => j(false)} className="text-[13px] sub px-3 py-2">
                    Retour
                  </button>
                  <button
                    onClick={he}
                    disabled={!S.trim() || !!ue || O}
                    className="btn-ac px-4 py-2 disabled:opacity-40"
                  >
                    Créer et ajouter
                  </button>
                </div>
              </div>
            ) : (
              <>
                <input
                  autoFocus
                  value={T}
                  onChange={(Y) => M(Y.target.value)}
                  placeholder="Chercher ou nommer un exercice…"
                  className="tinput w-full mb-2"
                />
                <div className="max-h-52 overflow-y-auto">
                  {J.map((Y) => (
                    <button
                      key={Y.id}
                      onClick={() => ne(Y)}
                      className="w-full flex items-center justify-between py-2.5 px-1 hl-b text-left active-dim"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="text-[14px] truncate">{Y.name}</div>
                        <div className="text-[10px] faint">
                          {Y.kind === 'timed' ? 'Durée' : equipLabel(Y.equip)}
                        </div>
                      </div>
                      <PlusIcon size={15} className="acc shrink-0" />
                    </button>
                  ))}
                  {J.length === 0 && (
                    <p className="text-[12px] faint py-2 px-1">
                      {T.trim()
                        ? 'Aucun exercice de ce muscle ne correspond.'
                        : "Aucun exercice de ce muscle dans ta bibliothèque pour l'instant."}
                    </p>
                  )}
                </div>
                <button
                  onClick={le}
                  className="w-full flex items-center gap-2 mt-2 py-2.5 px-1 text-left active-dim"
                  style={{
                    borderTop: '1px solid var(--hairline)',
                  }}
                >
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: 'var(--ac)',
                    }}
                  >
                    <PlusIcon
                      size={15}
                      style={{
                        color: 'var(--onac)',
                      }}
                    />
                  </span>
                  <span className="text-[14px] font-medium acc">
                    {T.trim() ? `Cr\xE9er \xAB ${T.trim()} \xBB` : 'Créer un nouvel exercice'}
                  </span>
                </button>
                <button
                  onClick={() => {
                    L(false);
                    M('');
                  }}
                  className="text-[13px] sub py-2 mt-1"
                >
                  Fermer
                </button>
              </>
            )}
          </div>
        ) : (
          <button
            onClick={() => L(true)}
            className="text-[14px] font-medium acc py-1.5 flex items-center gap-1.5"
          >
            <PlusIcon size={15} />
            {' Ajouter un exercice'}
          </button>
        )}
      </div>
      {g.length < 2 && (
        <p className="text-[11px] faint">Ajoute au moins 2 exercices pour faire une rotation.</p>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <button onClick={onCancel} className="text-[13px] sub px-3 py-2">
          Annuler
        </button>
        <button onClick={it} disabled={!$e} className="btn-ac px-5 py-2.5 disabled:opacity-40">
          Créer le roulement
        </button>
      </div>
    </div>
  );
}
