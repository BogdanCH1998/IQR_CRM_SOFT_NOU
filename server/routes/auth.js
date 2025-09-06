const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const secret = 'cheie_secreta_super_sigura'; // înlocuiește cu o cheie reală sau folosește process.env.JWT_SECRET

router.post('/login', (req, res) => {
  const { email, parola } = req.body;

  if (!email || !parola) {
    return res.status(400).json({ mesaj: 'Email și parolă obligatorii' });
  }

  db.query(
    'SELECT * FROM angajati WHERE email = ?',
    [email],
    async (err, results) => {
      if (err) {
        console.error('Eroare la interogare:', err);
        return res.status(500).json({ mesaj: 'Eroare internă' });
      }

      if (results.length === 0) {
        return res.status(401).json({ mesaj: 'Email inexistent' });
      }

      const angajat = results[0];
      const parolaCorecta = await bcrypt.compare(parola, angajat.parola);

      if (!parolaCorecta) {
        return res.status(401).json({ mesaj: 'Parolă incorectă' });
      }

      delete angajat.parola;

      // ✅ Creează token JWT
      const token = jwt.sign(
        {
          id: angajat.id,
          email: angajat.email,
          isAdmin: angajat.isAdmin,
        },
        secret,
        { expiresIn: '1h' }
      );

      // ✅ Răspuns cu token + utilizator
      res.json({
        mesaj: 'Autentificare reușită',
        token,
        utilizator: angajat,
      });
    }
  );
});

module.exports = router;
