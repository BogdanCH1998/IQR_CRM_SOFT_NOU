import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Snackbar,
  Alert,
  CircularProgress,
  Stack,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { API_LINK } from '../../../ApiLink.jsx';

function EditPontaj() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // câmpuri formular
  const [data, setData] = useState(''); // YYYY-MM-DD
  const [client, setClient] = useState('');
  const [timp, setTimp] = useState(''); // INT
  const [distanta, setDistanta] = useState(''); // string (permitem , și .)
  const [comentariu, setComentariu] = useState('');

  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  // helper: acceptă și virgulă pt. zecimale; întoarce number sau null
  const parseDistanta = (val) => {
    if (val === null || val === undefined) return null;
    const cleaned = String(val).replace(',', '.').trim();
    if (cleaned === '') return null;
    const num = parseFloat(cleaned);
    return Number.isNaN(num) ? null : num;
  };

  // încărcăm pontajul
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API_LINK}/pontaj/${id}`);
        const row = await res.json();
        if (!res.ok) {
          throw new Error(row?.mesaj || 'Nu am putut încărca pontajul.');
        }
        if (!alive) return;

        // normalizăm valorile pentru formular
        const dateStr = row?.data
          ? String(row.data).split('T')[0] // păstrăm doar YYYY-MM-DD
          : '';

        setData(dateStr);
        setClient(row?.client ?? '');
        setTimp(
          row?.timp === null || row?.timp === undefined ? '' : String(row.timp)
        );
        setDistanta(
          row?.distanta === null || row?.distanta === undefined
            ? ''
            : String(row.distanta)
        );
        setComentariu(row?.comentariu ?? '');
      } catch (e) {
        setSnackbar({
          open: true,
          mesaj: e.message || 'Eroare la încărcare',
          severitate: 'error',
        });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // validări minime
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
      data,
      client: client.trim(),
      timp: parseInt(timp, 10),
      distanta: parseDistanta(distanta),
      comentariu: comentariu?.trim() || null,
      // NOTĂ: created_by NU se schimbă la edit (e setat la creare)
    };

    try {
      setSaving(true);
      const res = await fetch(`${API_LINK}/pontaj/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const dataRes = await res.json();

      if (!res.ok) {
        throw new Error(dataRes?.mesaj || 'Eroare la actualizare pontaj.');
      }

      setSnackbar({
        open: true,
        mesaj: dataRes?.mesaj || 'Pontaj actualizat cu succes!',
        severitate: 'success',
      });

      // mergem înapoi la listă
      setTimeout(() => navigate('/'), 700);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj: error.message || 'Eroare la actualizare',
        severitate: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <Stack alignItems="center" spacing={2}>
            <CircularProgress />
            <Typography>Se încarcă pontajul…</Typography>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Editează pontajul #{id}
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
            label="Timp (ore)"
            value={timp}
            onChange={(e) => {
              const v = e.target.value.replace(/[^\d]/g, ''); // doar cifre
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

          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/pontaj')}
              disabled={saving}
            >
              Renunță
            </Button>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={saving}
            >
              {saving ? 'Se salvează…' : 'Salvează'}
            </Button>
          </Stack>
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

export default EditPontaj;
