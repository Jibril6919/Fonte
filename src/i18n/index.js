import DICTS_DATA from './locales/index.js';

export let currentLang = 'fr';

let currentCountry = 'FR';

export const locale = () =>
  currentLang === 'fr' ? 'fr-FR' : currentLang + '-' + (currentCountry || 'US');

export const i18n = (function () {
  var DICTS = DICTS_DATA;
  var cur = null;
  var cache = new Map();
  var pats = [];
  var NUM = /[+\-\u2212]?\d(?:[\d\u202f\u00a0 .,]*\d)?/g;
  function esc(x) {
    return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  function load(L) {
    cur = DICTS[L] || null;
    cache = new Map();
    pats = [];
    if (!cur) {
      return;
    }
    var P = cur.pat || {};
    for (var k in P) {
      var parts = k.split(/\{(\d+)\}/);
      var re = '^';
      var idx = [];
      var lit = '';
      for (var i = 0; i < parts.length; i++) {
        if (i % 2 === 0) {
          re += esc(parts[i]);
          var tt = parts[i].trim();
          if (tt.length > lit.length) {
            lit = tt;
          }
        } else {
          re += '([\\s\\S]*?)';
          idx.push(+parts[i]);
        }
      }
      pats.push({
        re: new RegExp(re + '$'),
        idx: idx,
        out: P[k],
        lit: lit,
      });
    }
    pats.sort(function (a, b) {
      return b.lit.length - a.lit.length;
    });
  }
  function hole(x) {
    var t = String(x).trim();
    var E = cur.exact;
    if (t && E[t] !== undefined) {
      return String(x).replace(t, E[t]);
    } else {
      return x;
    }
  }
  function tx(core) {
    var E = cur.exact;
    var r = E[core];
    if (r !== undefined) {
      return r;
    }
    var nums = [];
    var k2 = core.replace(NUM, function (x) {
      nums.push(x);
      return '{' + (nums.length - 1) + '}';
    });
    if (nums.length && E[k2] !== undefined) {
      return E[k2].replace(/\{(\d+)\}/g, function (a, b) {
        return nums[+b];
      });
    }
    for (var i = 0; i < pats.length; i++) {
      var p = pats[i];
      if (p.lit && core.indexOf(p.lit) < 0) {
        continue;
      }
      var mm = p.re.exec(core);
      if (mm) {
        var o = p.out;
        for (var j = 0; j < p.idx.length; j++) {
          o = o.split('{' + p.idx[j] + '}').join(hole(mm[j + 1]));
        }
        return o;
      }
    }
    if (core.indexOf(', ') > 0) {
      var cs = core.split(', ');
      if (
        cs.every(function (q) {
          return E[q] !== undefined;
        })
      ) {
        return cs
          .map(function (q) {
            return E[q];
          })
          .join(', ');
      }
    }
    return null;
  }
  function seg(x) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(x);
    var c = m[2];
    if (!c) {
      return x;
    }
    var y = tx(c);
    if (y == null) {
      var pm = /^([^A-Za-z\u00C0-\u017F\d\u00AB"]+)([\s\S]+)$/.exec(c);
      if (pm) {
        y = tx(pm[2]);
        if (y != null) {
          y = pm[1] + y;
        }
      }
    }
    if (y == null) {
      return x;
    } else {
      return m[1] + y + m[3];
    }
  }
  function t(str) {
    if (!cur || typeof str !== 'string' || str.length > 600 || !/[A-Za-z\u00C0-\u017F]/.test(str)) {
      return str;
    }
    var c = cache.get(str);
    if (c !== undefined) {
      return c;
    }
    var out = seg(str);
    if (out === str && /\s(\u00B7|\u2014|\u2192)\s/.test(str)) {
      var parts = str.split(/(\s(?:\u00B7|\u2014|\u2192)\s)/);
      var ch = false;
      parts = parts.map(function (x, i) {
        if (i % 2) {
          return x;
        }
        var y = seg(x);
        if (y !== x) {
          ch = true;
        }
        return y;
      });
      if (ch) {
        out = parts.join('');
      }
    }
    if (out === str && typeof window !== 'undefined' && window.__zzCollect) {
      window.__zzMiss.add(str.trim());
    }
    cache.set(str, out);
    return out;
  }
  function trArr(c) {
    var out = [];
    var ch = false;
    var i = 0;
    var n = c.length;
    while (i < n) {
      var x = c[i];
      if (typeof x !== 'string' && typeof x !== 'number') {
        out.push(x);
        i++;
        continue;
      }
      var run = [];
      while (
        i < n &&
        (typeof c[i] === 'string' ||
          typeof c[i] === 'number' ||
          c[i] == null ||
          typeof c[i] === 'boolean')
      ) {
        if (c[i] != null && typeof c[i] !== 'boolean') {
          run.push(c[i]);
        }
        i++;
      }
      var joined = run.join('');
      var tj = t(joined);
      if (tj !== joined && run.length > 1) {
        out.push(tj);
        ch = true;
        continue;
      }
      for (var k = 0; k < run.length; k++) {
        var p = run[k];
        if (typeof p !== 'string') {
          out.push(p);
          continue;
        }
        if (run[k + 1] === 's') {
          var ps = t(p + 's');
          if (ps !== p + 's') {
            out.push(ps);
            ch = true;
            k++;
            continue;
          }
        }
        var y = t(p);
        if (y !== p) {
          ch = true;
        }
        out.push(y);
      }
    }
    if (ch) {
      return out;
    } else {
      return c;
    }
  }
  function fix(type, props) {
    if (!cur || !props || typeof type !== 'string') {
      return props;
    }
    var np = null;
    var c = props.children;
    if (typeof c === 'string') {
      var tc = t(c);
      if (tc !== c) {
        np = Object.assign({}, props, {
          children: tc,
        });
      }
    } else if (Array.isArray(c)) {
      var a = trArr(c);
      if (a !== c) {
        np = Object.assign({}, props, {
          children: a,
        });
      }
    }
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (k) {
      var v = (np || props)[k];
      if (typeof v === 'string') {
        var y = t(v);
        if (y !== v) {
          np = np || Object.assign({}, props);
          np[k] = y;
        }
      }
    });
    return np || props;
  }
  function wrap(mod) {
    var oj = mod.jsx;
    var ojs = mod.jsxs;
    var o = {};
    for (var k in mod) {
      o[k] = mod[k];
    }
    o.jsx = function (ty, p) {
      var a = [].slice.call(arguments);
      a[1] = fix(ty, p);
      return oj.apply(null, a);
    };
    o.jsxs = function (ty, p) {
      var a = [].slice.call(arguments);
      a[1] = fix(ty, p);
      return ojs.apply(null, a);
    };
    return o;
  }
  function set(lang, country) {
    var L = DICTS[lang] ? lang : lang && lang !== 'fr' ? 'en' : 'fr';
    currentCountry = country || 'FR';
    if (L !== currentLang) {
      currentLang = L;
      load(L);
    }
  }
  if (typeof window !== 'undefined') {
    ['alert', 'confirm', 'prompt'].forEach(function (f) {
      var of = window[f];
      if (typeof of == 'function') {
        window[f] = function (m) {
          var a = [].slice.call(arguments);
          a[0] = t(m);
          return of.apply(window, a);
        };
      }
    });
  }
  return {
    t: t,
    wrap: wrap,
    set: set,
    has: function (l) {
      return !!DICTS[l];
    },
    list: function () {
      return Object.keys(DICTS);
    },
  };
})();
