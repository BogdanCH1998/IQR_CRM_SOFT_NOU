const express = require('express');
const cors = require('cors'); // ✅ adaugă
const db = require('./db');
const dotenv = require('dotenv');
const angajatiRoutes = require('./routes/angajati');
const authRoutes = require('./routes/auth');
const serviciiRouter = require('./routes/servicii');
const clientiRouter = require('./routes/clienti');
const pontajRouter = require('./routes/pontaj');
const salarizareRouter = require('./routes/salarizare');

dotenv.config();

const app = express();

// ✅ configurează CORS ca să accepte cereri din frontend
app.use(
  cors({
    origin: 'http://localhost:5173', // adresează cererile din frontend Vite
    credentials: true, // dacă vei folosi cookies în viitor
  })
);

app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use('/angajati', angajatiRoutes);
app.use('/auth', authRoutes);
app.use('/servicii', serviciiRouter);
app.use('/clienti', clientiRouter);
app.use('/pontaj', pontajRouter);
app.use('/salarizare', salarizareRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Serverul rulează pe portul ${PORT}`);
});
