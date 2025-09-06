// routes/salarizare.js
const express = require('express');
const router = express.Router();
const db = require('../db'); // importă conexiunea/pool-ul tău MySQL
console.log('[salarizare-router] loaded');
router.get('/_debug', (req, res) => {
  res.json({
    ok: true,
    router: 'salarizare v2 (fara camp global data)',
    time: new Date().toISOString(),
  });
});
// ========= Config =========
const RANGE = Array.from({ length: 20 }, (_, i) => i + 1);
const BASE_FIELDS = ['angajat_id'];
const DETAIL_FIELDS = RANGE.flatMap((n) => [
  `descriere${n}`,
  `cantitate${n}`,
  `pret${n}`,
  `suma${n}`,
  `data${n}`,
]);
const ALL_FIELDS = [...BASE_FIELDS, ...DETAIL_FIELDS];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ========= Helpers =========
function isNumber(val) {
  return val !== null && val !== undefined && !isNaN(Number(val));
}

function isValidDateStr(s) {
  if (!s || !DATE_RE.test(s)) return false;
  // validăm și calendaristic: new Date("YYYY-MM-DD") e tolerant, verificăm componentele
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() + 1 === m &&
    dt.getUTCDate() === d
  );
}

// întoarce true dacă există cel puțin o linie cu oricare din câmpuri completate
function hasAtLeastOneDetailLine(payload) {
  return RANGE.some(
    (n) =>
      payload[`descriere${n}`] ||
      payload[`cantitate${n}`] !== undefined ||
      payload[`pret${n}`] !== undefined ||
      payload[`suma${n}`] !== undefined ||
      payload[`data${n}`]
  );
}

// normalizează/curăță pentru INSERT; calculează sumaN dacă nu e trimisă, dar există cantitateN și pretN
function sanitizeInsert(body) {
  const data = {};

  // angajat obligatoriu
  if (!isNumber(body.angajat_id)) {
    throw new Error('angajat_id este obligatoriu și trebuie să fie numeric.');
  }
  data.angajat_id = Number(body.angajat_id);

  let anyDetail = false;

  RANGE.forEach((n) => {
    const dKey = `descriere${n}`;
    const qKey = `cantitate${n}`;
    const pKey = `pret${n}`;
    const sKey = `suma${n}`;
    const dtKey = `data${n}`;

    // text
    if (body[dKey] !== undefined && body[dKey] !== '') {
      data[dKey] = body[dKey];
      anyDetail = true;
    }

    // date
    if (body[dtKey] !== undefined && body[dtKey] !== '') {
      if (!isValidDateStr(body[dtKey])) {
        throw new Error(`"${dtKey}" trebuie să fie în format YYYY-MM-DD.`);
      }
      data[dtKey] = body[dtKey];
      anyDetail = true;
    }

    // numeric
    const q = body[qKey];
    const p = body[pKey];
    const s = body[sKey];

    if (q !== undefined && q !== '') {
      data[qKey] = isNumber(q) ? Number(q) : null;
      anyDetail = true;
    }
    if (p !== undefined && p !== '') {
      data[pKey] = isNumber(p) ? Number(p) : null;
      anyDetail = true;
    }

    if (s !== undefined && s !== '') {
      data[sKey] = isNumber(s) ? Number(s) : null;
      anyDetail = true;
    } else if (isNumber(q) && isNumber(p)) {
      data[sKey] = Number(q) * Number(p);
      anyDetail = true;
    }
  });

  if (!anyDetail) {
    throw new Error(
      'Trebuie completată cel puțin o linie de detalii (descriere/cantitate/preț/dată).'
    );
  }

  return data;
}

// normalizează/curăță pentru UPDATE
function sanitizeUpdate(body) {
  const data = {};

  if (body.angajat_id !== undefined) {
    if (!isNumber(body.angajat_id)) {
      throw new Error('angajat_id trebuie să fie numeric.');
    }
    data.angajat_id = Number(body.angajat_id);
  }

  RANGE.forEach((n) => {
    const dKey = `descriere${n}`;
    const qKey = `cantitate${n}`;
    const pKey = `pret${n}`;
    const sKey = `suma${n}`;
    const dtKey = `data${n}`;

    if (body[dKey] !== undefined) data[dKey] = body[dKey];

    if (body[dtKey] !== undefined) {
      const v = body[dtKey];
      if (v === '' || v === null) {
        data[dtKey] = null;
      } else {
        if (!isValidDateStr(v)) {
          throw new Error(`"${dtKey}" trebuie să fie în format YYYY-MM-DD.`);
        }
        data[dtKey] = v;
      }
    }

    const q = body[qKey];
    const p = body[pKey];
    const s = body[sKey];

    if (q !== undefined)
      data[qKey] =
        q === '' || q === null ? null : isNumber(q) ? Number(q) : null;
    if (p !== undefined)
      data[pKey] =
        p === '' || p === null ? null : isNumber(p) ? Number(p) : null;

    // Reguli pentru sKey la UPDATE:
    // - dacă vine explicit, îl folosim
    // - altfel, dacă s-a trimis q sau p, (re)calculăm doar dacă avem ambele numerice; dacă una lipsă -> setăm null
    const hasQ = q !== undefined;
    const hasP = p !== undefined;
    const hasS = s !== undefined;

    if (hasS) {
      data[sKey] =
        s === '' || s === null ? null : isNumber(s) ? Number(s) : null;
    } else if (hasQ || hasP) {
      const qVal = hasQ ? data[qKey] : undefined;
      const pVal = hasP ? data[pKey] : undefined;
      if (isNumber(qVal) && isNumber(pVal)) {
        data[sKey] = qVal * pVal;
      } else {
        data[sKey] = null; // dacă nu putem calcula corect, anulăm suma
      }
    }
  });

  return data;
}

function buildUpdateSql(data) {
  const keys = Object.keys(data).filter((k) => ALL_FIELDS.includes(k));
  if (keys.length === 0) return { setClause: '', values: [] };
  const setClause = keys.map((k) => `\`${k}\` = ?`).join(', ');
  const values = keys.map((k) => data[k]);
  return { setClause, values };
}

// ========= Routes =========

// GET /api/salarizare  (listare)
router.get('/', (req, res) => {
  const sql = `
    SELECT s.*, CONCAT(a.nume, ' ', a.prenume) AS angajat
    FROM salarizare s
    JOIN angajati a ON a.id = s.angajat_id
    ORDER BY s.id DESC
  `;
  db.query(sql, (err, rows) => {
    if (err)
      return res
        .status(500)
        .json({ mesaj: 'Eroare la interogare', detalii: err.message });
    res.json(rows);
  });
});

// GET /api/salarizare/:id  (afișare după ID)
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT s.*, CONCAT(a.nume, ' ', a.prenume) AS angajat
    FROM salarizare s
    JOIN angajati a ON a.id = s.angajat_id
    WHERE s.id = ?
    LIMIT 1
  `;
  db.query(sql, [id], (err, rows) => {
    if (err)
      return res
        .status(500)
        .json({ mesaj: 'Eroare la interogare', detalii: err.message });
    if (rows.length === 0)
      return res.status(404).json({ mesaj: 'Înregistrare inexistentă' });
    res.json(rows[0]);
  });
});

// POST /api/salarizare  (creare)
router.post('/', (req, res) => {
  try {
    const payload = sanitizeInsert(req.body);
    const keys = Object.keys(payload);
    const placeholders = keys.map(() => '?').join(', ');
    const sql = `INSERT INTO salarizare (${keys
      .map((k) => `\`${k}\``)
      .join(', ')}) VALUES (${placeholders})`;

    db.query(
      sql,
      keys.map((k) => payload[k]),
      (err, result) => {
        if (err)
          return res
            .status(500)
            .json({ mesaj: 'Eroare la salvare', detalii: err.message });
        res.json({ mesaj: 'Salarizare adăugată', id: result.insertId });
      }
    );
  } catch (e) {
    res.status(400).json({ mesaj: e.message });
  }
});

// PUT /api/salarizare/:id  (editare)
router.put('/:id', (req, res) => {
  const { id } = req.params;
  try {
    const payload = sanitizeUpdate(req.body);
    const { setClause, values } = buildUpdateSql(payload);

    if (!setClause) {
      return res
        .status(400)
        .json({ mesaj: 'Nu ai trimis câmpuri de actualizat.' });
    }

    const sql = `UPDATE salarizare SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    db.query(sql, [...values, id], (err, result) => {
      if (err)
        return res
          .status(500)
          .json({ mesaj: 'Eroare la actualizare', detalii: err.message });
      if (result.affectedRows === 0)
        return res.status(404).json({ mesaj: 'Înregistrare inexistentă' });
      res.json({ mesaj: 'Actualizat cu succes' });
    });
  } catch (e) {
    res.status(400).json({ mesaj: e.message });
  }
});

// DELETE /api/salarizare/:id  (ștergere)
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const sql = `DELETE FROM salarizare WHERE id = ?`;
  db.query(sql, [id], (err, result) => {
    if (err)
      return res
        .status(500)
        .json({ mesaj: 'Eroare la ștergere', detalii: err.message });
    if (result.affectedRows === 0)
      return res.status(404).json({ mesaj: 'Înregistrare inexistentă' });
    res.json({ mesaj: 'Șters cu succes' });
  });
});

module.exports = router;
