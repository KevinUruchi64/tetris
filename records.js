'use strict';

// Records locales: persistencia en localStorage y pintado de la tabla.
const Records = (() => {
  const KEY = 'tetris.records';
  const MAX_SCORES = 5;
  const MAX_NAME = 12;

  // copia en memoria por si localStorage no está disponible o no admite escrituras
  let memory = null;
  let writeFailed = false;

  const empty = () => ({ scores: [], bestCombo: 0, maxLines: 0 });
  const isCount = v => Number.isSafeInteger(v) && v >= 0;
  const cleanName = name => Array.from(name.trim()).slice(0, MAX_NAME).join('') || 'Anónimo';

  function validate(data) {
    if (!data || !Array.isArray(data.scores) || !isCount(data.bestCombo) || !isCount(data.maxLines)) {
      return empty();
    }
    const valid = e => e && typeof e.name === 'string' &&
      isCount(e.score) && isCount(e.lines) && isCount(e.level);
    if (!data.scores.every(valid)) return empty();
    const scores = data.scores
      .map(e => ({ name: cleanName(e.name), score: e.score, lines: e.lines, level: e.level }))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_SCORES);
    return { scores, bestCombo: data.bestCombo, maxLines: data.maxLines };
  }

  function load() {
    if (writeFailed) return validate(memory);
    let raw;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      return validate(memory);
    }
    try {
      return validate(JSON.parse(raw));
    } catch {
      return empty();
    }
  }

  function save(data) {
    memory = data;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      writeFailed = false;
    } catch {
      writeFailed = true; // los records no sobreviven a la recarga
    }
  }

  // inserta la entrada en data.scores y devuelve su posición (-1 si no entra)
  function insert(data, entry) {
    if (entry.score <= 0) return -1;
    // en empate queda por detrás de las puntuaciones que ya estaban
    let index = data.scores.findIndex(e => entry.score > e.score);
    if (index === -1) index = data.scores.length;
    if (index >= MAX_SCORES) return -1;
    data.scores.splice(index, 0, entry);
    data.scores.length = Math.min(data.scores.length, MAX_SCORES);
    return index;
  }

  function add(entry) {
    const data = load();
    const index = insert(data, { ...entry, name: cleanName(entry.name) });
    if (index !== -1) save(data);
    return index;
  }

  // tabla con la entrada aún sin guardar, para resaltar su puesto
  function preview(entry) {
    const data = load();
    const index = insert(data, entry);
    return { data, index };
  }

  function updateStats(combo, lines) {
    const data = load();
    data.bestCombo = Math.max(data.bestCombo, combo);
    data.maxLines = Math.max(data.maxLines, lines);
    save(data);
  }

  function reset() {
    memory = null;
    writeFailed = false;
    try {
      localStorage.removeItem(KEY);
    } catch {
      // nada que borrar
    }
  }

  function row(cellTag, values) {
    const tr = document.createElement('tr');
    for (const value of values) {
      const cell = document.createElement(cellTag);
      cell.textContent = value; // nunca innerHTML: el nombre lo escribe el jugador
      tr.appendChild(cell);
    }
    return tr;
  }

  function render(container, highlight = -1, data = load()) {
    const table = document.createElement('table');
    table.className = 'records-table';
    table.createTHead().appendChild(row('th', ['#', 'Nombre', 'Puntos', 'Líneas', 'Nivel']));
    const body = table.createTBody();
    data.scores.forEach((e, i) => {
      const tr = row('td', [i + 1, e.name, e.score.toLocaleString(), e.lines, e.level]);
      if (i === highlight) tr.className = 'highlight';
      body.appendChild(tr);
    });
    if (!data.scores.length) {
      const tr = row('td', ['Sin records todavía']);
      tr.firstChild.colSpan = 5;
      body.appendChild(tr);
    }

    const stats = document.createElement('p');
    stats.className = 'records-stats';
    stats.textContent = `Mejor combo: ${data.bestCombo} · Líneas máximas: ${data.maxLines}`;

    container.replaceChildren(table, stats);
  }

  return { add, preview, updateStats, reset, render };
})();
