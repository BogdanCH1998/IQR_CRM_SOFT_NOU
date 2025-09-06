// src/pages/pontaj/CrearePontaj.jsx
import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Snackbar,
  Alert,
} from '@mui/material';
import axios from 'axios';
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_LINK } from '../../../ApiLink.jsx';
import { UserContext } from '../../../context/UserContext.jsx';

function CrearePontaj() {
  const navigate = useNavigate();
  const { utilizator } = useContext(UserContext); // 👈 avem { id, ... }

  const todayStr = new Date().toISOString().slice(0, 10);
  const [data, setData] = useState(todayStr);
  const [client, setClient] = useState('');
  const [timp, setTimp] = useState(''); // minute/ore – INT
  const [distanta, setDistanta] = useState(''); // km – DECIMAL
  const [comentariu, setComentariu] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  // helper pt. distanță: acceptă și virgulă
  const parseDistanta = (val) => {
    if (val === null || val === undefined) return null;
    const cleaned = String(val).replace(',', '.').trim();
    if (cleaned === '') return null;
    const num = parseFloat(cleaned);
    return Number.isNaN(num) ? null : num;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!utilizator?.id) {
      setSnackbar({
        open: true,
        mesaj: 'Nu ești autentificat. Reîncearcă după login.',
        severitate: 'error',
      });
      return;
    }

    if (!String(data).trim()) {
      setSnackbar({
        open: true,
        mesaj: 'Te rog alege data.',
        severitate: 'warning',
      });
      return;
    }
    if (!client.trim()) {
      setSnackbar({
        open: true,
        mesaj: 'Te rog completează clientul.',
        severitate: 'warning',
      });
      return;
    }
    if (String(timp).trim() === '' || Number.isNaN(parseInt(timp, 10))) {
      setSnackbar({
        open: true,
        mesaj: 'Te rog completează timpul (număr întreg ≥ 0).',
        severitate: 'warning',
      });
      return;
    }

    const payload = {
      data: data, // YYYY-MM-DD
      client: client.trim(),
      timp: parseInt(timp, 10),
      distanta: parseDistanta(distanta),
      comentariu: comentariu?.trim() || null,
      created_by: utilizator.id, // 👈 atașat automat, invizibil în UI
    };

    try {
      setLoading(true);
      const res = await axios.post(`${API_LINK}/pontaj`, payload);

      setSnackbar({
        open: true,
        mesaj: res?.data?.mesaj || 'Pontaj creat cu succes!',
        severitate: 'success',
      });

      // reset form
      setData(todayStr);
      setClient('');
      setTimp('');
      setDistanta('');
      setComentariu('');

      setTimeout(() => {
        navigate('/');
      }, 800);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj:
          error?.response?.data?.mesaj ||
          'Eroare la creare pontaj. Încearcă din nou.',
        severitate: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ padding: 4, mt: 5 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Adaugă pontaj
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label="Data"
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            InputLabelProps={{ shrink: true }}
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label="Client"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="Ex: Worker Partner"
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label="Timp (minute/ore)"
            value={timp}
            onChange={(e) => {
              const v = e.target.value.replace(/[^\d]/g, '');
              setTimp(v);
            }}
            placeholder="Ex: 120"
            inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', min: 0 }}
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label="Distanță (km) – opțional"
            value={distanta}
            onChange={(e) => setDistanta(e.target.value)}
            placeholder="Ex: 12.5"
            helperText="Poți folosi punct sau virgulă pentru zecimale"
            inputProps={{ inputMode: 'decimal' }}
          />

          <TextField
            fullWidth
            margin="normal"
            label="Comentariu (opțional)"
            value={comentariu}
            onChange={(e) => setComentariu(e.target.value)}
            placeholder="Ex: deplasare teren, întâlnire client"
            multiline
            rows={3}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 2 }}
            disabled={loading}
          >
            {loading ? 'Se salvează…' : 'Salvează pontajul'}
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severitate}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: '100%' }}
        >
          {snackbar.mesaj}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default CrearePontaj;
