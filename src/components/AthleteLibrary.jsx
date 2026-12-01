import { XIcon } from 'lucide-react';

export function AthleteLibrary({ lib, onDel }) {
  var L = lib || {
    eq: [],
    mu: [],
    ex: [],
  };
  var n = (L.eq || []).length + (L.mu || []).length + (L.ex || []).length;
  function g(t, f, it) {
    if ((it || []).length) {
      return (
        <div className="mb-2">
          <div className="text-[10.5px] faint mb-1">{t}</div>
          <div className="flex flex-wrap gap-1.5">
            {it.map(function (v) {
              return (
                <span
                  key={v.id}
                  className="pill flex items-center gap-1.5"
                  style={{
                    background: 'var(--surface2)',
                  }}
                >
                  {v.l || v.name}
                  <button
                    onClick={function () {
                      onDel(f, v.id);
                    }}
                    className="faint"
                    aria-label={'Supprimer ' + (v.l || v.name)}
                  >
                    <XIcon size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      );
    } else {
      return null;
    }
  }
  return (
    <div className="mb-4">
      <div className="lbl mb-1.5">Ajouté pour lui</div>
      {n ? (
        <div>
          {g('Matériel', 'eq', L.eq)}
          {g('Muscles', 'mu', L.mu)}
          {g('Exercices', 'ex', L.ex)}
          <p className="text-[10.5px] faint leading-relaxed">
            Séparé de tes listes perso. Supprimer un matériel ou un muscle repasse les exercices
            concernés sur « Autre » et lui renvoie le programme.
          </p>
        </div>
      ) : (
        <p className="text-[11.5px] faint leading-relaxed">
          Rien pour l'instant. Le matériel, les muscles et les exercices créés dans ses programmes
          atterrissent ici, pas dans tes listes.
        </p>
      )}
    </div>
  );
}
