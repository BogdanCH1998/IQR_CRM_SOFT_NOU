// server/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const secret = 'cheie_secreta_super_sigura'; // folosește aceeași cheie ca în auth.js

// ✅ Middleware pentru verificare token
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mesaj: 'Token lipsă sau invalid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, secret);
    req.utilizator = decoded; // atașăm userul decodat în request
    next();
  } catch (err) {
    return res.status(403).json({ mesaj: 'Token invalid sau expirat' });
  }
}

// ✅ Middleware pentru verificare dacă userul este admin
function requireAdmin(req, res, next) {
  if (!req.utilizator || !req.utilizator.isAdmin) {
    return res.status(403).json({ mesaj: 'Acces interzis. Doar admini.' });
  }
  next();
}

module.exports = {
  verifyToken,
  requireAdmin,
};
