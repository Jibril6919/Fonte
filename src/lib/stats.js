// Calculs purs (sans React) : faciles à tester avec Vitest.
import { startOfDay, parseISODate } from './dates';

/** 1RM estimé (formule d'Epley) : 100 kg × 10 reps -> 133,3 kg */
export const estimate1RM = (weight, reps) =>
  weight > 0 && reps > 0 ? weight * (1 + reps / 30) : 0;

/** Clé de jour "AAAA-MM-JJ" (heure locale) */
export const dateKey = (t) => {
  const d = new Date(t);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};

/**
 * Statistiques d'un exercice sur tout l'historique : meilleure série, records par nombre de reps,
 * 1RM estimé, courbes de progression, records cardio.
 * @param history  liste des séances
 * @param u        fonction qui dit si un exercice d'une séance est le bon
 */
export function exerciseStats(history, u) {
  let c = new Map();
  let p = 0;
  let m = null;
  let x = null;
  let w = null;
  let N = null;
  let _ = null;
  let v = 0;
  let k = 0;
  let P = [];
  let A = [];
  let R = [];
  let q = [];
  let F = [];
  let re = [...history].reverse();
  for (let we of re) {
    let fe = we.exercises.find((se) => u(se));
    if (!fe) {
      continue;
    }
    let Z = 0;
    let $ = null;
    let ee = null;
    let H = null;
    fe.sets.forEach((se) => {
      if (se.durSec != null) {
        if (H == null || se.durSec > H) {
          H = se.durSec;
        }
      } else if (se.min != null || se.sec != null) {
        let Ce = (parseFloat(se.min) || 0) * 60 + (parseFloat(se.sec) || 0);
        let Ne = parseFloat(se.speed) || 0;
        if ($ == null || Ne > $) {
          $ = Ne;
        }
        if (ee == null || Ce > ee) {
          ee = Ce;
        }
      } else if (se.reps > 0) {
        let Ce = estimate1RM(se.weight, se.reps);
        if (Ce > Z) {
          Z = Ce;
        }
      }
    });
    if (Z > 0) {
      A.push({
        x: we.date,
        y: Math.round(Z * 10) / 10,
      });
    }
    if ($ != null) {
      R.push({
        x: we.date,
        y: $,
      });
    }
    if (ee != null) {
      q.push({
        x: we.date,
        y: ee,
      });
    }
    if (H != null) {
      F.push({
        x: we.date,
        y: H,
      });
    }
  }
  for (let we of history) {
    let fe = we.exercises.find((Z) => u(Z));
    if (fe) {
      p++;
      m ||= we.date;
      if (P.length < 5) {
        P.push({
          date: we.date,
          sets: fe.sets,
        });
      }
      fe.sets.forEach((Z) => {
        if (Z.durSec != null) {
          if (_ == null || Z.durSec > _) {
            _ = Z.durSec;
          }
          v += Z.durSec;
        } else if (Z.min != null || Z.sec != null) {
          let $ = (parseFloat(Z.min) || 0) * 60 + (parseFloat(Z.sec) || 0);
          if (w == null || Z.speed > w) {
            w = Z.speed;
          }
          if (N == null || $ > N) {
            N = $;
          }
        } else if (Z.reps > 0) {
          let $ = c.get(Z.reps);
          if (!$ || Z.weight > $.weight) {
            c.set(Z.reps, {
              weight: Z.weight,
              date: we.date,
            });
          }
          if (!x || Z.weight > x.weight || (Z.weight === x.weight && Z.reps > x.reps)) {
            x = {
              weight: Z.weight,
              reps: Z.reps,
              date: we.date,
            };
          }
          let ee = estimate1RM(Z.weight, Z.reps);
          if (ee > k) {
            k = ee;
          }
        }
      });
    }
  }
  return {
    table: [...c.entries()].sort((we, fe) => we[0] - fe[0]),
    sessions: p,
    lastDate: m,
    bestSet: x,
    maxSpeed: w,
    maxDurSec: N,
    maxTimedSec: _,
    totalTimedSec: v,
    bestE1RM: k,
    recent: P,
    e1rmSeries: A,
    speedSeries: R,
    cardioDurSeries: q,
    timedSeries: F,
  };
}

/**
 * Maintien adaptatif : estime les vraies calories de maintien à partir des calories notées
 * et de l'évolution du poids (régression linéaire sur 28 jours, 7 jours ignorés après un changement d'objectif).
 */
export function adaptiveMaintenance({ now, scAt, unit, entries, getDay, getActivity, formula }) {
  let td = startOfDay(now);
  let D = 28;
  let bd = new Date(td);
  let t0 = new Date(bd.getFullYear(), bd.getMonth(), bd.getDate() - D).getTime();
  let kc = [];
  let act = 0;
  let scA = scAt || 0;
  let scE = scA ? startOfDay(scA) + 604800000 : 0;
  let cut = scE > t0;
  if (cut) {
    t0 = Math.min(td, scE);
  }
  for (let q = D; q >= 1; q--) {
    let dt = new Date(bd.getFullYear(), bd.getMonth(), bd.getDate() - q).getTime();
    if (dt < t0) {
      continue;
    }
    let k = dateKey(dt);
    let v = getDay(k);
    if (v && v.kcal > 0) {
      kc.push(v.kcal);
      act += getActivity(k);
    }
  }
  let lb = unit === 'lb';
  let pw = (v) => {
    let x = parseFloat(String(v ?? '').replace(',', '.'));
    if (x > 0) {
      if (lb) {
        return x * 0.45359237;
      } else {
        return x;
      }
    } else {
      return null;
    }
  };
  let pts = [];
  entries.forEach((e) => {
    if (!e) {
      return;
    }
    if (Array.isArray(e.weighins) && e.weighins.length) {
      e.weighins.forEach((w) => {
        let y = pw(w && w.weight);
        let t =
          w && w.date != null && w.date !== ''
            ? typeof w.date == 'number'
              ? w.date
              : parseISODate(w.date)
            : null;
        if (y && t) {
          pts.push([t, y]);
        }
      });
    } else {
      let y = pw(e.weight);
      if (y && e.date) {
        pts.push([+e.date, y]);
      }
    }
  });
  pts = pts.filter((p) => p[0] >= t0 && p[0] < td + 86400000);
  let nK = kc.length;
  let nW = pts.length;
  let sp =
    nW > 1 ? (Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0]))) / 86400000 : 0;
  let r = {
    nK,
    nW,
    span: Math.round(sp),
    ok: false,
    cut,
    wait: scE > td ? Math.ceil((scE - td) / 86400000) : 0,
  };
  if (nK < 14 || nW < 4 || sp < 14) {
    return r;
  }
  let mx = pts.reduce((a, p) => a + p[0], 0) / nW;
  let my = pts.reduce((a, p) => a + p[1], 0) / nW;
  let sxx = 0;
  let sxy = 0;
  pts.forEach((p) => {
    sxx += (p[0] - mx) * (p[0] - mx);
    sxy += (p[0] - mx) * (p[1] - my);
  });
  let sl = sxx > 0 ? (sxy / sxx) * 86400000 : 0;
  let avg = kc.reduce((a, v) => a + v, 0) / nK;
  let est = Math.round((avg - sl * 7700 - act / nK) / 10) * 10;
  let f = formula ?? null;
  r.ok = true;
  r.est = est;
  r.avg = Math.round(avg);
  r.chg4 = sl * 28;
  r.good = nK >= 21 && nW >= 8 && sp >= 21;
  r.formula = f;
  r.weird = est < 1200 || est > 6000 || (!!f && !!(Math.abs(est - f) > 1000));
  return r;
}
