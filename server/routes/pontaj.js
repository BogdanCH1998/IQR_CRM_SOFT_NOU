// routes/pontaj.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// câmpuri simple (fără JOIN) – folosite doar intern dacă e nevoie
const SELECT_FIELDS = `
  id, \`data\`, client, timp, distanta, comentariu, created_by, created_at, updated_at
`;

// === GET – TOATE ÎNREGISTRĂRILE DE PONTAJ (cu numele angajatului) ===
router.get('/', (req, res) => {
  const sql = `
    SELECT p.id, p.data, p.client, p.timp, p.distanta, p.comentariu,
           p.created_by,
           CONCAT(a.nume, ' ', a.prenume) AS created_by_name,
           p.created_at, p.updated_at
    FROM pontaj p
    LEFT JOIN angajati a ON a.id = p.created_by
    ORDER BY p.id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(results);
  });
});
// === GET – paginat DOAR pentru utilizatorul curent ===
// Preferabil: req.user.id din middleware de auth (JWT / sesiune).
// Fallback: ?userId=123 din query dacă nu ai încă middleware.
router.get('/my/page', (req, res) => {
  const startRow = Math.max(parseInt(req.query.startRow || 0, 10), 0);
  const endRow = Math.max(parseInt(req.query.endRow || 50, 10), startRow + 1);
  const limit = Math.max(endRow - startRow, 1);
  const offset = startRow;

  // userId din auth sau query
  const userId = req.user?.id || parseInt(req.query.userId, 10);
  if (!userId) {
    return res
      .status(400)
      .json({ mesaj: 'Lipsește userId (sau autentificare).' });
  }

  const ALLOWED_SORT = {
    id: 'p.id',
    data: 'p.data',
    client: 'p.client',
    timp: 'p.timp',
    distanta: 'p.distanta',
    created_at: 'p.created_at',
    updated_at: 'p.updated_at',
  };
  const sortBy = String(req.query.sortBy || 'id');
  const sortDir =
    String(req.query.sortDir || 'DESC').toUpperCase() === 'ASC'
      ? 'ASC'
      : 'DESC';
  const sortCol = ALLOWED_SORT[sortBy] || 'p.id';

  const q = (req.query.q || '').trim();

  // Filtre de dată (YYYY-MM-DD)
  const DATE_RX = /^\d{4}-\d{2}-\d{2}$/;
  let dateFrom = (req.query.dateFrom || '').trim();
  let dateTo = (req.query.dateTo || '').trim();
  const hasFrom = DATE_RX.test(dateFrom);
  const hasTo = DATE_RX.test(dateTo);
  if (hasFrom && hasTo && dateFrom > dateTo) {
    const t = dateFrom;
    dateFrom = dateTo;
    dateTo = t;
  }

  const whereParts = ['p.created_by = ?'];
  const params = [userId];

  if (q) {
    whereParts.push(`(p.client LIKE ? OR p.comentariu LIKE ?)`);
    params.push(`%${q}%`, `%${q}%`);
  }
  if (hasFrom && hasTo) {
    whereParts.push(`p.data BETWEEN ? AND ?`);
    params.push(dateFrom, dateTo);
  } else if (hasFrom) {
    whereParts.push(`p.data >= ?`);
    params.push(dateFrom);
  } else if (hasTo) {
    whereParts.push(`p.data <= ?`);
    params.push(dateTo);
  }

  const whereClause = `WHERE ${whereParts.join(' AND ')}`;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM pontaj p
    ${whereClause}
  `;

  const dataSql = `
    SELECT p.id, p.data, p.client, p.timp, p.distanta, p.comentariu,
           p.created_by, p.created_at, p.updated_at
    FROM pontaj p
    ${whereClause}
    ORDER BY ${sortCol} ${sortDir}
    LIMIT ? OFFSET ?
  `;

  db.query(countSql, params, (errCount, countRows) => {
    if (errCount) return res.status(500).json({ mesaj: 'Eroare la numărare' });
    const total = countRows?.[0]?.total || 0;

    db.query(dataSql, [...params, limit, offset], (errData, rows) => {
      if (errData)
        return res.status(500).json({ mesaj: 'Eroare la interogare' });
      res.json({ rows, total, lastRow: total });
    });
  });
});

router.get('/page', (req, res) => {
  const startRow = Math.max(parseInt(req.query.startRow || 0, 10), 0);
  const endRow = Math.max(parseInt(req.query.endRow || 50, 10), startRow + 1);
  const limit = Math.max(endRow - startRow, 1);
  const offset = startRow;

  const ALLOWED_SORT = {
    id: 'p.id',
    data: 'p.data',
    client: 'p.client',
    timp: 'p.timp',
    distanta: 'p.distanta',
    created_at: 'p.created_at',
    updated_at: 'p.updated_at',
    created_by_name: 'a.nume, a.prenume',
  };
  const sortBy = String(req.query.sortBy || 'id');
  const sortDir =
    String(req.query.sortDir || 'DESC').toUpperCase() === 'ASC'
      ? 'ASC'
      : 'DESC';
  const sortCol = ALLOWED_SORT[sortBy] || 'p.id';

  const q = (req.query.q || '').trim();

  // ✅ NOI: filtre de dată (YYYY-MM-DD)
  const dateFrom = (req.query.dateFrom || '').trim();
  const dateTo = (req.query.dateTo || '').trim();
  const DATE_RX = /^\d{4}-\d{2}-\d{2}$/;
  const hasFrom = DATE_RX.test(dateFrom);
  const hasTo = DATE_RX.test(dateTo);

  const whereParts = [];
  const params = [];

  if (q) {
    whereParts.push(
      `(p.client LIKE ? OR p.comentariu LIKE ? OR CONCAT(a.nume, ' ', a.prenume) LIKE ?)`
    );
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  if (hasFrom && hasTo) {
    whereParts.push(`p.data BETWEEN ? AND ?`);
    params.push(dateFrom, dateTo);
  } else if (hasFrom) {
    whereParts.push(`p.data >= ?`);
    params.push(dateFrom);
  } else if (hasTo) {
    whereParts.push(`p.data <= ?`);
    params.push(dateTo);
  }

  const whereClause = whereParts.length
    ? `WHERE ${whereParts.join(' AND ')}`
    : '';

  const countSql = `
    SELECT COUNT(*) AS total
    FROM pontaj p
    LEFT JOIN angajati a ON a.id = p.created_by
    ${whereClause}
  `;

  const dataSql = `
    SELECT p.id, p.data, p.client, p.timp, p.distanta, p.comentariu,
           p.created_by, CONCAT(a.nume, ' ', a.prenume) AS created_by_name,
           p.created_at, p.updated_at
    FROM pontaj p
    LEFT JOIN angajati a ON a.id = p.created_by
    ${whereClause}
    ORDER BY ${sortCol} ${sortDir}
    LIMIT ? OFFSET ?
  `;

  db.query(countSql, params, (errCount, countRows) => {
    if (errCount) return res.status(500).json({ mesaj: 'Eroare la numărare' });
    const total = countRows?.[0]?.total || 0;

    db.query(dataSql, [...params, limit, offset], (errData, rows) => {
      if (errData)
        return res.status(500).json({ mesaj: 'Eroare la interogare' });
      res.json({ rows, total, lastRow: total });
    });
  });
});
// === GET – Total ore lucrate pentru un angajat ===
// === GET – Total ore lucrate în luna curentă pentru un utilizator ===
router.get('/sum-luna/:id', (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT IFNULL(SUM(timp), 0) AS totalOre
    FROM pontaj
    WHERE created_by = ? 
      AND MONTH(data) = MONTH(CURDATE()) 
      AND YEAR(data) = YEAR(CURDATE())
  `;

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Eroare SQL:', err);
      return res.status(500).json({ mesaj: 'Eroare la interogare' });
    }
    res.json({ totalOre: result[0].totalOre });
  });
});
// === GET – PONTAJ DUPĂ ID (cu numele angajatului) ===
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT p.id, p.data, p.client, p.timp, p.distanta, p.comentariu,
           p.created_by,
           CONCAT(a.nume, ' ', a.prenume) AS created_by_name,
           p.created_at, p.updated_at
    FROM pontaj p
    LEFT JOIN angajati a ON a.id = p.created_by
    WHERE p.id = ?
  `;
  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    if (results.length === 0)
      return res.status(404).json({ mesaj: 'Pontajul nu a fost găsit' });
    res.json(results[0]);
  });
});

// === POST – ADAUGĂ PONTAJ ===
router.post('/', (req, res) => {
  let { data, client, timp, distanta, comentariu, created_by } = req.body;

  // validări minime
  if (!data || !String(data).trim()) {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "data" este obligatoriu (YYYY-MM-DD)' });
  }
  if (!client || !String(client).trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "client" este obligatoriu' });
  }
  if (timp === undefined || timp === null || String(timp).trim() === '') {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "timp" este obligatoriu (minute/ore – INT)' });
  }
  if (!created_by || !String(created_by).trim()) {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "created_by" este obligatoriu' });
  }

  // normalizări
  client = String(client).trim();
  timp = parseInt(timp, 10);
  if (Number.isNaN(timp) || timp < 0) {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "timp" trebuie să fie un număr întreg ≥ 0' });
  }

  if (
    distanta !== undefined &&
    distanta !== null &&
    String(distanta).trim() !== ''
  ) {
    distanta = parseFloat(distanta);
    if (Number.isNaN(distanta) || distanta < 0) {
      return res
        .status(400)
        .json({ mesaj: 'Câmpul "distanta" trebuie să fie un număr ≥ 0' });
    }
  } else {
    distanta = null;
  }

  comentariu = comentariu ? String(comentariu) : null;

  const insertSql = `
    INSERT INTO pontaj (\`data\`, client, timp, distanta, comentariu, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const vals = [data, client, timp, distanta, comentariu, created_by];

  db.query(insertSql, vals, (err, result) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la inserare' });

    const newId = result.insertId;
    // returnăm rândul creat cu numele angajatului
    const selectNew = `
      SELECT p.id, p.data, p.client, p.timp, p.distanta, p.comentariu,
             p.created_by, CONCAT(a.nume, ' ', a.prenume) AS created_by_name,
             p.created_at, p.updated_at
      FROM pontaj p
      LEFT JOIN angajati a ON a.id = p.created_by
      WHERE p.id = ?
    `;
    db.query(selectNew, [newId], (err2, rows) => {
      if (err2)
        return res
          .status(500)
          .json({ mesaj: 'Eroare la citirea pontajului creat' });
      res.status(201).json({
        mesaj: 'Pontaj adăugat cu succes!',
        pontaj: rows[0],
      });
    });
  });
});

// === PUT – EDITEAZĂ PONTAJ ===
router.put('/:id', (req, res) => {
  const { id } = req.params;
  let { data, client, timp, distanta, comentariu } = req.body;

  if (!data || !String(data).trim()) {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "data" este obligatoriu (YYYY-MM-DD)' });
  }
  if (!client || !String(client).trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "client" este obligatoriu' });
  }
  if (timp === undefined || timp === null || String(timp).trim() === '') {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "timp" este obligatoriu (minute/ore – INT)' });
  }
  client = String(client).trim();
  timp = parseInt(timp, 10);
  if (Number.isNaN(timp) || timp < 0) {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "timp" trebuie să fie un număr întreg ≥ 0' });
  }

  if (
    distanta !== undefined &&
    distanta !== null &&
    String(distanta).trim() !== ''
  ) {
    distanta = parseFloat(distanta);
    if (Number.isNaN(distanta) || distanta < 0) {
      return res
        .status(400)
        .json({ mesaj: 'Câmpul "distanta" trebuie să fie un număr ≥ 0' });
    }
  } else {
    distanta = null;
  }

  comentariu = comentariu ? String(comentariu) : null;

  const sql = `
  UPDATE pontaj
  SET \`data\` = ?, client = ?, timp = ?, distanta = ?, comentariu = ?, updated_at = NOW()
  WHERE id = ?
`;
  const vals = [data, client, timp, distanta, comentariu, id];
  db.query(sql, vals, (err, result) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la actualizare' });
    if (result.affectedRows === 0)
      return res.status(404).json({ mesaj: 'Pontajul nu a fost găsit' });

    // returnăm rândul actualizat cu numele angajatului
    const selectUpd = `
      SELECT p.id, p.data, p.client, p.timp, p.distanta, p.comentariu,
             p.created_by, CONCAT(a.nume, ' ', a.prenume) AS created_by_name,
             p.created_at, p.updated_at
      FROM pontaj p
      LEFT JOIN angajati a ON a.id = p.created_by
      WHERE p.id = ?
    `;
    db.query(selectUpd, [id], (err2, rows) => {
      if (err2)
        return res
          .status(500)
          .json({ mesaj: 'Eroare la citirea pontajului actualizat' });
      res.json({
        mesaj: 'Pontaj actualizat cu succes!',
        pontaj: rows[0],
      });
    });
  });
});

// === DELETE – ȘTERGE PONTAJ ===
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM pontaj WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la ștergere' });
    if (result.affectedRows === 0)
      return res.status(404).json({ mesaj: 'Pontajul nu a fost găsit' });
    res.json({ mesaj: 'Pontaj șters cu succes' });
  });
});

module.exports = router;
