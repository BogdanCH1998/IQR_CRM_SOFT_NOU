const express = require('express');
const router = express.Router();
const db = require('../db');

// === GET TOȚI CLIENȚII ===
router.get('/', (req, res) => {
  const sql = `
    SELECT id, cod_client, nume, cif, telefon, email, contact
    FROM clienti
    ORDER BY id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(results);
  });
});

// === GET – UN CLIENT DUPĂ ID ===
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT id, cod_client, nume, cif, telefon, email, contact
    FROM clienti
    WHERE id = ?
  `;
  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    if (results.length === 0)
      return res.status(404).json({ mesaj: 'Clientul nu a fost găsit' });
    res.json(results[0]);
  });
});

// === POST – ADAUGĂ CLIENT (generează cod_client = CL-{id} dacă nu vine în body) ===
router.post('/', (req, res) => {
  const { cod_client, nume, cif, telefon, email, contact } = req.body;

  if (!nume || !nume.trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "nume" este obligatoriu' });
  }
  if (!cif || !cif.trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "cif" este obligatoriu' });
  }

  const hasCod = !!(cod_client && cod_client.trim());

  const insertSql = hasCod
    ? `INSERT INTO clienti (cod_client, nume, cif, telefon, email, contact)
       VALUES (?, ?, ?, ?, ?, ?)`
    : `INSERT INTO clienti (nume, cif, telefon, email, contact)
       VALUES (?, ?, ?, ?, ?)`;

  const insertVals = hasCod
    ? [
        cod_client.trim(),
        nume.trim(),
        cif.trim(),
        telefon || null,
        email || null,
        contact || null,
      ]
    : [
        nume.trim(),
        cif.trim(),
        telefon || null,
        email || null,
        contact || null,
      ];

  db.query(insertSql, insertVals, (err, result) => {
    if (err) {
      const duplicate = err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062;
      return res.status(400).json({
        mesaj: duplicate
          ? 'Codul clientului sau CIF-ul există deja.'
          : 'Eroare la inserare.',
      });
    }

    const newId = result.insertId;

    const afterInsert = (cb) => cb(); // no-op helper
    const maybeUpdate = hasCod
      ? afterInsert
      : (cb) =>
          db.query(
            'UPDATE clienti SET cod_client = ? WHERE id = ?',
            [`CL-${newId}`, newId],
            cb
          );

    maybeUpdate((err2) => {
      if (err2) {
        const duplicate = err2?.code === 'ER_DUP_ENTRY' || err2?.errno === 1062;
        return res.status(400).json({
          mesaj: duplicate
            ? 'Eroare la generarea codului clientului: cod deja existent.'
            : 'Eroare la generarea codului clientului.',
        });
      }

      db.query(
        `SELECT id, cod_client, nume, cif, telefon, email, contact
         FROM clienti WHERE id = ?`,
        [newId],
        (err3, rows) => {
          if (err3)
            return res
              .status(500)
              .json({ mesaj: 'Eroare la citirea clientului creat' });

          res.status(201).json({
            mesaj: 'Client adăugat cu succes!',
            client: rows[0],
          });
        }
      );
    });
  });
});

// === PUT – EDITEAZĂ CLIENT ===
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { cod_client, nume, cif, telefon, email, contact } = req.body;

  if (!nume || !nume.trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "nume" este obligatoriu' });
  }
  if (!cif || !cif.trim()) {
    return res.status(400).json({ mesaj: 'Câmpul "cif" este obligatoriu' });
  }
  if (!cod_client || !cod_client.trim()) {
    return res
      .status(400)
      .json({ mesaj: 'Câmpul "cod client" este obligatoriu' });
  }

  const sql = `
    UPDATE clienti
    SET nume = ?, cif = ?, telefon = ?, email = ?, contact = ?, cod_client = ?
    WHERE id = ?
  `;
  db.query(
    sql,
    [
      nume.trim(),
      cif.trim(),
      telefon || null,
      email || null,
      contact || null,
      cod_client.trim(),
      id,
    ],
    (err, result) => {
      if (err) {
        const duplicate = err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062;
        return res.status(400).json({
          mesaj: duplicate
            ? 'Codul clientului sau CIF-ul există deja.'
            : 'Eroare la actualizare',
        });
      }
      if (result.affectedRows === 0)
        return res.status(404).json({ mesaj: 'Clientul nu a fost găsit' });

      db.query(
        `SELECT id, cod_client, nume, cif, telefon, email, contact
         FROM clienti WHERE id = ?`,
        [id],
        (err2, rows) => {
          if (err2)
            return res
              .status(500)
              .json({ mesaj: 'Eroare la citirea clientului actualizat' });
          res.json({
            mesaj: 'Client actualizat cu succes!',
            client: rows[0],
          });
        }
      );
    }
  );
});

// === DELETE – ȘTERGE CLIENT ===
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM clienti WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la ștergere' });
    if (result.affectedRows === 0)
      return res.status(404).json({ mesaj: 'Clientul nu a fost găsit' });
    res.json({ mesaj: 'Client șters cu succes' });
  });
});

module.exports = router;
