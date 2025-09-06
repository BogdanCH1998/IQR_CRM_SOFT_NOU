const express = require('express');
const router = express.Router();
const db = require('../db');

// === GET TOATE SERVICIILE ===
router.get('/', (req, res) => {
  const sql =
    'SELECT id, cod_servicii, nume, descriere FROM servicii ORDER BY id DESC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(results);
  });
});

// === GET – UN SERVICIU DUPĂ ID ===
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const sql =
    'SELECT id, cod_servicii, nume, descriere FROM servicii WHERE id = ?';
  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    if (results.length === 0)
      return res.status(404).json({ mesaj: 'Serviciul nu a fost găsit' });
    res.json(results[0]);
  });
});

// === POST – ADAUGĂ SERVICIU (generează cod_servicii = s{id} dacă nu vine în body) ===
router.post('/', (req, res) => {
  const { cod_servicii, nume, descriere } = req.body;
  if (!nume || !nume.trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "nume" este obligatoriu' });
  }

  const hasCod = !!(cod_servicii && cod_servicii.trim());

  const insertSql = hasCod
    ? 'INSERT INTO servicii (cod_servicii, nume, descriere) VALUES (?, ?, ?)'
    : 'INSERT INTO servicii (nume, descriere) VALUES (?, ?)';

  const insertVals = hasCod
    ? [cod_servicii.trim(), nume.trim(), descriere || null]
    : [nume.trim(), descriere || null];

  db.query(insertSql, insertVals, (err, result) => {
    if (err) {
      const duplicate = err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062;
      return res.status(400).json({
        mesaj: duplicate
          ? 'Codul serviciului există deja. Alege alt cod sau lasă-l gol pentru generare automată.'
          : 'Eroare la inserare.',
      });
    }

    const newId = result.insertId;

    const afterInsert = (cb) => cb(); // no-op helper
    const maybeUpdate = hasCod
      ? afterInsert
      : (cb) =>
          db.query(
            'UPDATE servicii SET cod_servicii = ? WHERE id = ?',
            [`s${newId}`, newId],
            cb
          );

    maybeUpdate((err2) => {
      if (err2) {
        const duplicate = err2?.code === 'ER_DUP_ENTRY' || err2?.errno === 1062;
        return res.status(400).json({
          mesaj: duplicate
            ? 'Eroare la generarea codului serviciului: cod deja existent.'
            : 'Eroare la generarea codului serviciului.',
        });
      }

      db.query(
        'SELECT id, cod_servicii, nume, descriere FROM servicii WHERE id = ?',
        [newId],
        (err3, rows) => {
          if (err3)
            return res
              .status(500)
              .json({ mesaj: 'Eroare la citirea serviciului creat' });

          res.status(201).json({
            mesaj: 'Serviciu adăugat cu succes!',
            serviciu: rows[0],
          });
        }
      );
    });
  });
});

// === PUT – EDITEAZĂ SERVICIU ===
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { cod_servicii, nume, descriere } = req.body;

  if (!nume || !nume.trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "nume" este obligatoriu' });
  }

  if (!cod_servicii || !cod_servicii.trim()) {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "cod serviciu" este obligatoriu' });
  }

  const sql =
    'UPDATE servicii SET nume = ?, descriere = ?, cod_servicii =?  WHERE id = ?';
  db.query(
    sql,
    [nume.trim(), descriere || null, cod_servicii, id],
    (err, result) => {
      if (err) return res.status(500).json({ mesaj: 'Eroare la actualizare' });
      if (result.affectedRows === 0)
        return res.status(404).json({ mesaj: 'Serviciul nu a fost găsit' });

      db.query(
        'SELECT id, cod_servicii, nume, descriere FROM servicii WHERE id = ?',
        [id],
        (err2, rows) => {
          if (err2)
            return res
              .status(500)
              .json({ mesaj: 'Eroare la citirea serviciului actualizat' });
          res.json({
            mesaj: 'Serviciu actualizat cu succes!',
            serviciu: rows[0],
          });
        }
      );
    }
  );
});

// === DELETE – ȘTERGE SERVICIU ===
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM servicii WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la ștergere' });
    if (result.affectedRows === 0)
      return res.status(404).json({ mesaj: 'Serviciul nu a fost găsit' });
    res.json({ mesaj: 'Serviciu șters cu succes' });
  });
});

module.exports = router;
