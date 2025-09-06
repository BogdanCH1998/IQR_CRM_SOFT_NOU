const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const sharp = require('sharp');

// === Configurare upload imagine de profil (buffer + redimensionare) ===
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/upload', upload.single('imagine'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ mesaj: 'Nicio imagine trimisă' });
  }

  const filename = `profil_${Date.now()}.jpg`;
  const outputPath = path.join('uploads', filename);

  try {
    await sharp(req.file.buffer)
      .resize(350, 380)
      .jpeg({ quality: 90 })
      .toFile(outputPath);

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${filename}`;
    res.json({ link: fileUrl });
  } catch (err) {
    console.error('Eroare la procesarea imaginii:', err);
    res.status(500).json({ mesaj: 'Eroare la salvarea imaginii' });
  }
});

// === GET TOȚI ANGAJAȚII ===
router.get('/', (req, res) => {
  db.query('SELECT * FROM angajati', (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(results);
  });
});

// === GET – UN ANGAJAT DUPĂ ID ===
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM angajati WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    if (results.length === 0)
      return res.status(404).json({ mesaj: 'Angajatul nu a fost găsit' });
    res.json(results[0]);
  });
});

// === POST – ADAUGĂ UN ANGAJAT ===
router.post('/', async (req, res) => {
  const {
    nume,
    prenume,
    prescurtare_nume,
    email,
    parola,
    telefon,
    cont_bancar,
    isAdmin,
  } = req.body;
  if (!nume || !prenume || !email || !parola) {
    return res.status(400).json({ mesaj: 'Câmpurile obligatorii lipsesc' });
  }

  try {
    const parolaCriptata = await bcrypt.hash(parola, 10);
    const query = `
      INSERT INTO angajati (
        nume, prenume, prescurtare_nume, email, parola,
        telefon, cont_bancar, isAdmin
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      nume,
      prenume,
      prescurtare_nume,
      email,
      parolaCriptata,
      telefon,
      cont_bancar || null,
      isAdmin ? 1 : 0,
    ];

    db.query(query, values, (err) => {
      if (err) return res.status(500).json({ mesaj: 'Eroare la inserare' });
      res.status(201).json({ mesaj: 'Angajat adăugat cu succes!' });
    });
  } catch (error) {
    res.status(500).json({ mesaj: 'Eroare internă' });
  }
});

// === PUT – EDITEAZĂ ANGAJAT ===
router.put('/:id', (req, res) => {
  const { id } = req.params;
  let {
    nume,
    prenume,
    prescurtare_nume,
    email,
    telefon,
    cont_bancar,
    isAdmin,
    viteza,
    respectare_sarcini,
    punctualitate,
    autonomie,
    inteligenta,
    atitudine_profesionala,
    comunicare,
    prezenta_fizica,
    spirit_de_echipa,
    loialitate,
    cod_angajat,
    sex,
    data_nasterii,
    cnp,
    adresa_domiciliu,
    judet,
    stare_civila,
    grupa_sangvina,
    copii_intretinere,
    nota_finala,
    functie,
    evenimente_negative,
    imagine_profil,
  } = req.body;

  if (data_nasterii) {
    try {
      data_nasterii = new Date(data_nasterii).toISOString().slice(0, 10);
    } catch (err) {
      return res.status(400).json({ mesaj: 'Data nașterii este invalidă' });
    }
  }

  const query = `
    UPDATE angajati SET
      nume = ?, prenume = ?, prescurtare_nume = ?, email = ?, telefon = ?, cont_bancar = ?, isAdmin = ?,
      viteza = ?, respectare_sarcini = ?, punctualitate = ?, autonomie = ?, inteligenta = ?,
      atitudine_profesionala = ?, comunicare = ?, prezenta_fizica = ?, spirit_de_echipa = ?, loialitate = ?,
      cod_angajat = ?, sex = ?, data_nasterii = ?, cnp = ?, adresa_domiciliu = ?, judet = ?,
      stare_civila = ?, grupa_sangvina = ?, copii_intretinere = ?,
      nota_finala = ?, functie = ?, evenimente_negative = ?, imagine_profil = ?
    WHERE id = ?
  `;

  const values = [
    nume,
    prenume,
    prescurtare_nume,
    email,
    telefon,
    cont_bancar,
    isAdmin,
    viteza,
    respectare_sarcini,
    punctualitate,
    autonomie,
    inteligenta,
    atitudine_profesionala,
    comunicare,
    prezenta_fizica,
    spirit_de_echipa,
    loialitate,
    cod_angajat,
    sex,
    data_nasterii,
    cnp,
    adresa_domiciliu,
    judet,
    stare_civila,
    grupa_sangvina,
    copii_intretinere,
    nota_finala,
    functie,
    evenimente_negative,
    imagine_profil,
    id,
  ];

  db.query(query, values, (err) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la actualizare' });
    res.json({ mesaj: 'Angajat actualizat cu succes!' });
  });
});

// === DELETE – ȘTERGE ANGAJAT ===
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM angajati WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la ștergere' });
    if (result.affectedRows === 0)
      return res.status(404).json({ mesaj: 'Angajatul nu a fost găsit' });
    res.json({ mesaj: 'Angajat șters cu succes' });
  });
});

// === UPLOAD PDF DOCUMENTE PENTRU ANGAJAT ===
const pdfStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/documente/');
  },
  filename: (req, file, cb) => {
    const docType = req.body.tip_document || 'document';
    const ext = path.extname(file.originalname);
    const fileName = `${docType}_${Date.now()}${ext}`;
    cb(null, fileName);
  },
});

const pdfUpload = multer({
  storage: pdfStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Doar fișiere PDF sunt permise!'), false);
    }
  },
});

// Lista documente permise
const allowedFields = [
  'carte_identitate',
  'certificat_nastere',
  'certificat_casatorie',
  'adeverinta_medicala',
  'cazier_judiciar',
  'diplome_studii',
  'cv',
  'iban',
  'cerere_angajare',
  'chestionar_candidat',
  'test_psihologic',
  'roi',
  'ccm',
  'politica_confidentialitate',
  'politica_echipamente',
  'ghid_comportament',
  'nota_informare',
  'declaratie_confidentialitate',
  'medicina_muncii',
  'protectia_muncii',
  'diploma_igiena',
  'diploma_curatenie',
  'contract_munca',
  'acte_aditionale',
  'fisa_postului',
];

// Ruta upload PDF specific pentru un angajat și un tip
router.post('/upload-pdf/:id', pdfUpload.single('document'), (req, res) => {
  const { id } = req.params;
  const { tip_document } = req.body;

  if (!req.file || !tip_document) {
    return res
      .status(400)
      .json({ mesaj: 'Lipsesc fișierul sau tipul documentului' });
  }

  if (!allowedFields.includes(tip_document)) {
    return res.status(400).json({ mesaj: 'Tip document invalid' });
  }

  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/documente/${
    req.file.filename
  }`;
  const query = `UPDATE angajati SET \`${tip_document}\` = ? WHERE id = ?`;

  db.query(query, [fileUrl, id], (err) => {
    if (err)
      return res.status(500).json({ mesaj: 'Eroare la salvarea documentului' });
    res.json({
      mesaj: `Document '${tip_document}' încărcat cu succes!`,
      link: fileUrl,
    });
  });
});

// ========================================================================
// === CLIENTI DINAMIC (pivot angajati_clienti) ===========================
// ========================================================================
const MAX_CLIENTI = 10;

// helper pentru placeholders IN (?, ?, ...)
function makeInPlaceholders(arr) {
  return arr.map(() => '?').join(',');
}

// 0) Clienți disponibili (ne-alocați activ acestui angajat) — util pentru UI
//    GET /angajati/:id/clienti/disponibili?search=term
router.get('/:id/clienti/disponibili', (req, res) => {
  const { id } = req.params;
  const { search } = req.query;

  const base = `
    SELECT c.id, c.cod_client, c.nume, c.cif, c.telefon, c.email, c.contact
    FROM clienti c
    LEFT JOIN angajati_clienti ac
      ON ac.client_id = c.id AND ac.angajat_id = ? AND ac.valid_to IS NULL
    WHERE ac.id IS NULL
  `;

  const params = [id];
  const whereSearch = search
    ? ` AND (c.cod_client LIKE ? OR c.nume LIKE ? OR c.cif LIKE ?)`
    : '';

  if (search) {
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const sql = base + whereSearch + ' ORDER BY c.nume ASC';
  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(rows);
  });
});

// 1) Lista clienților activi ai unui angajat (cu rol/prioritate)
router.get('/:id/clienti', (req, res) => {
  const { id } = req.params;
  const q = `
    SELECT
      c.id, c.cod_client, c.nume, c.cif, c.telefon, c.email, c.contact,
      ac.rol, ac.prioritate, ac.valid_from
    FROM clienti c
    JOIN angajati_clienti ac
      ON ac.client_id = c.id AND ac.valid_to IS NULL
    WHERE ac.angajat_id = ?
    ORDER BY ac.prioritate DESC, c.nume ASC
  `;
  db.query(q, [id], (err, rows) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(rows);
  });
});

// 2) Istoric alocări (active + închise) pentru un angajat
router.get('/:id/clienti/istoric', (req, res) => {
  const { id } = req.params;
  const q = `
    SELECT
      ac.id, ac.angajat_id, ac.client_id, ac.valid_from, ac.valid_to, ac.rol, ac.prioritate,
      c.cod_client, c.nume AS client_nume
    FROM angajati_clienti ac
    JOIN clienti c ON c.id = ac.client_id
    WHERE ac.angajat_id = ?
    ORDER BY ac.valid_to IS NULL DESC, ac.valid_from DESC
  `;
  db.query(q, [id], (err, rows) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(rows);
  });
});

// 3) Adaugă (alocă) unul sau mai mulți clienți unui angajat
// body: { clientIds: number[], rol?: 'titular'|'backup', prioritate?: number }
router.post('/:id/clienti', (req, res) => {
  const { id } = req.params;
  const { clientIds, rol = 'titular', prioritate = 0 } = req.body;

  if (!Array.isArray(clientIds) || clientIds.length === 0) {
    return res.status(400).json({ mesaj: 'Trimite clientIds ca array nenul' });
  }

  const qCount = `SELECT COUNT(*) AS cnt FROM angajati_clienti WHERE angajat_id = ? AND valid_to IS NULL`;
  db.query(qCount, [id], (err, rows) => {
    if (err)
      return res.status(500).json({ mesaj: 'Eroare la verificare limită' });
    const already = rows[0]?.cnt || 0;

    const inPlace = makeInPlaceholders(clientIds);
    const qExisting = `
      SELECT client_id FROM angajati_clienti
      WHERE angajat_id = ? AND valid_to IS NULL AND client_id IN (${inPlace})
    `;
    db.query(qExisting, [id, ...clientIds], (err2, rows2) => {
      if (err2)
        return res
          .status(500)
          .json({ mesaj: 'Eroare la verificare existențe' });

      const existingIds = new Set(rows2.map((r) => r.client_id));
      const toInsert = clientIds.filter((cid) => !existingIds.has(cid));

      if (toInsert.length === 0) {
        return res
          .status(200)
          .json({ mesaj: 'Nimic de alocat (toți existau deja ca activi)' });
      }

      if (already + toInsert.length > MAX_CLIENTI) {
        return res.status(400).json({
          mesaj: `Depășește limita: are ${already} activi, încerci să mai adaugi ${toInsert.length}, limita este ${MAX_CLIENTI}`,
        });
      }

      const values = [];
      toInsert.forEach((cid) => {
        values.push([id, cid, rol, Number(prioritate) || 0]);
      });

      const qInsert = `
        INSERT INTO angajati_clienti (angajat_id, client_id, rol, prioritate)
        VALUES ${values.map(() => '(?, ?, ?, ?)').join(',')}
      `;
      const flat = values.flat();

      db.query(qInsert, flat, (err3) => {
        if (err3) return res.status(500).json({ mesaj: 'Eroare la alocare' });
        res.status(201).json({
          mesaj: `Alocați ${toInsert.length} client(i) către angajatul #${id}`,
          adaugati: toInsert,
        });
      });
    });
  });
});

// 4) Dezalocă (închide) un client activ al angajatului — setăm valid_to = NOW()
router.delete('/:id/clienti/:clientId', (req, res) => {
  const { id, clientId } = req.params;
  const q = `
    UPDATE angajati_clienti
    SET valid_to = NOW()
    WHERE angajat_id = ? AND client_id = ? AND valid_to IS NULL
  `;
  db.query(q, [id, clientId], (err, result) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la dezalocare' });
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ mesaj: 'Nu există o alocare activă pentru acest client' });
    }
    res.json({ mesaj: 'Client dezalocat (alocare închisă)' });
  });
});

// 5) Update meta (rol / prioritate) pe o alocare activă
// body: { rol?: 'titular'|'backup', prioritate?: number }
router.put('/:id/clienti/:clientId', (req, res) => {
  const { id, clientId } = req.params;
  const { rol, prioritate } = req.body;

  const fields = [];
  const values = [];

  if (rol) {
    fields.push('rol = ?');
    values.push(rol);
  }
  if (typeof prioritate !== 'undefined') {
    fields.push('prioritate = ?');
    values.push(Number(prioritate) || 0);
  }

  if (fields.length === 0) {
    return res
      .status(400)
      .json({ mesaj: 'Nimic de actualizat (rol/prioritate)' });
  }

  const q = `
    UPDATE angajati_clienti
    SET ${fields.join(', ')}
    WHERE angajat_id = ? AND client_id = ? AND valid_to IS NULL
  `;
  values.push(id, clientId);

  db.query(q, values, (err, result) => {
    if (err)
      return res.status(500).json({ mesaj: 'Eroare la actualizare alocare' });
    if (result.affectedRows === 0) {
      return res.status(404).json({ mesaj: 'Alocare activă negăsită' });
    }
    res.json({ mesaj: 'Alocare actualizată' });
  });
});

// 6) Sumar: câți clienți activi are un angajat + locuri libere
router.get('/:id/clienti/summary', (req, res) => {
  const { id } = req.params;
  const q = `
    SELECT
      COALESCE(SUM(ac.valid_to IS NULL), 0) AS clienti_activi,
      ${MAX_CLIENTI} - COALESCE(SUM(ac.valid_to IS NULL), 0) AS locuri_libere
    FROM angajati a
    LEFT JOIN angajati_clienti ac ON ac.angajat_id = a.id
    WHERE a.id = ?
    GROUP BY a.id
  `;
  db.query(q, [id], (err, rows) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la sumar' });
    if (rows.length === 0)
      return res.status(404).json({ mesaj: 'Angajat negăsit' });
    res.json(rows[0]);
  });
});

// 7) Toți angajații cu #clienți activi și locuri libere (pt. ecran distribuire)
router.get('/_lista/cu-clienti', (req, res) => {
  const q = `
    SELECT a.id, a.nume, a.prenume,
           COALESCE(SUM(ac.valid_to IS NULL), 0) AS clienti_activi,
           ${MAX_CLIENTI} - COALESCE(SUM(ac.valid_to IS NULL), 0) AS locuri_libere
    FROM angajati a
    LEFT JOIN angajati_clienti ac ON ac.angajat_id = a.id
    GROUP BY a.id
    ORDER BY clienti_activi DESC, a.nume ASC, a.prenume ASC
  `;
  db.query(q, (err, rows) => {
    if (err) return res.status(500).json({ mesaj: 'Eroare la interogare' });
    res.json(rows);
  });
});

module.exports = router;
