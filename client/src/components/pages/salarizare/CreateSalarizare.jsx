// src/pages/salarizare/CreareSalarizare.jsx
import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Snackbar,
  Alert,
  Select,
  MenuItem,
  Divider,
} from '@mui/material';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_LINK } from '../../../ApiLink.jsx';

const MAX_ROWS = 20;
const MIN_ROWS = 1;

const emptyRow = () => ({
  data: '',
  descriere: '',
  cantitate: '',
  pret: '',
  suma: '',
});

function CreareSalarizare() {
  const navigate = useNavigate();

  const [angajati, setAngajati] = useState([]);
  const [angajatId, setAngajatId] = useState('');
  const [rows, setRows] = useState([emptyRow()]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await axios.get(`${API_LINK}/angajati`);
        if (!mounted) return;
        setAngajati(Array.isArray(data) ? data : []);
      } catch (err) {
        setSnackbar({
          open: true,
          mesaj:
            err?.response?.data?.mesaj ||
            'Eroare la încărcarea listei de angajați.',
          severitate: 'error',
        });
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const closeSnackbar = () => setSnackbar((p) => ({ ...p, open: false }));

  const canAddRow = rows.length < MAX_ROWS;
  const canRemoveRow = rows.length > MIN_ROWS;

  const normalizeNum = (v) =>
    v === '' || v === null || v === undefined
      ? ''
      : String(v).replace(',', '.');

  const handleRowChange = (i, field, value) => {
    setRows((prev) => {
      const next = [...prev];
      const r = { ...next[i], [field]: value };

      if (field === 'cantitate' || field === 'pret') {
        r[field] = normalizeNum(value);
      }

      const q = parseFloat(r.cantitate);
      const p = parseFloat(r.pret);
      r.suma = !isNaN(q) && !isNaN(p) ? (q * p).toFixed(2) : '';

      next[i] = r;
      return next;
    });
  };

  const addRow = () => canAddRow && setRows((p) => [...p, emptyRow()]);
  const removeLastRow = () => canRemoveRow && setRows((p) => p.slice(0, -1));

  const total = useMemo(
    () =>
      rows.reduce((acc, r) => {
        const s = parseFloat(r.suma);
        return acc + (isNaN(s) ? 0 : s);
      }, 0),
    [rows]
  );

  // Validare minimă: să existe ceva completat pe vreo linie
  const validate = () => {
    if (!angajatId) {
      setSnackbar({
        open: true,
        mesaj: 'Te rog selectează un angajat.',
        severitate: 'warning',
      });
      return false;
    }
    const hasAny =
      rows.find(
        (r) =>
          r.descriere?.trim() ||
          r.data ||
          (r.cantitate !== '' && r.cantitate !== null) ||
          (r.pret !== '' && r.pret !== null)
      ) !== undefined;
    if (!hasAny) {
      setSnackbar({
        open: true,
        mesaj:
          'Completează cel puțin o linie: descriere, cantitate, preț sau dată.',
        severitate: 'warning',
      });
      return false;
    }
    for (const r of rows) {
      if (r.data && !/^\d{4}-\d{2}-\d{2}$/.test(r.data)) {
        setSnackbar({
          open: true,
          mesaj: 'Formatul datei trebuie să fie YYYY-MM-DD.',
          severitate: 'warning',
        });
        return false;
      }
    }
    return true;
  };

  // Payload în formatul așteptat de backend (fără "total" – e calculat server-side)
  const buildPayload = () => {
    const payload = { angajat_id: Number(angajatId) };
    for (let i = 0; i < MAX_ROWS; i++) {
      const idx = i + 1;
      const row = rows[i];
      if (!row) continue;

      if (row.descriere !== '') payload[`descriere${idx}`] = row.descriere;
      if (row.data !== '') payload[`data${idx}`] = row.data;

      const q = row.cantitate === '' ? undefined : Number(row.cantitate);
      const p = row.pret === '' ? undefined : Number(row.pret);
      const s = row.suma === '' ? undefined : Number(row.suma);

      if (q !== undefined && !Number.isNaN(q)) payload[`cantitate${idx}`] = q;
      if (p !== undefined && !Number.isNaN(p)) payload[`pret${idx}`] = p;
      if (s !== undefined && !Number.isNaN(s)) payload[`suma${idx}`] = s;
    }
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const payload = buildPayload();
      const res = await axios.post(`${API_LINK}/salarizare`, payload);

      setSnackbar({
        open: true,
        mesaj: res?.data?.mesaj || 'Salarizare creată cu succes!',
        severitate: 'success',
      });

      setRows([emptyRow()]); // reset linii; păstrăm angajatul
      setTimeout(() => navigate('/salarizare'), 800);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj:
          error?.response?.data?.mesaj ||
          'Eroare la creare salarizare. Încearcă din nou.',
        severitate: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Paper elevation={3} sx={{ p: 4, mt: 5, maxWidth: '1200px', mx: 'auto' }}>
        <Typography variant="h5" align="center" gutterBottom>
          Adaugă salarizare
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="subtitle2" sx={{ mt: 1, mb: 0.5 }}>
            Angajat
          </Typography>
          <Select
            fullWidth
            size="small"
            value={angajatId}
            onChange={(e) => setAngajatId(e.target.value)}
            displayEmpty
          >
            <MenuItem value="">
              <em>Selectează angajat</em>
            </MenuItem>
            {(Array.isArray(angajati) ? angajati : []).map((a) => {
              const value = a.id ?? a.ID ?? a.angajat_id;
              const label =
                a.nume && a.prenume
                  ? `${a.nume} ${a.prenume}`
                  : a.nume || a.email || `ID ${value}`;
              return (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              );
            })}
          </Select>

          <Divider sx={{ my: 2 }} />

          {rows.map((row, i) => {
            const nr = i + 1;
            return (
              <Box
                key={i}
                sx={{
                  borderBottom:
                    i < rows.length - 1 ? '1px dashed #e0e0e0' : 'none',
                  pb: 2,
                  mb: 2,
                }}
              >
                <Typography variant="body2" sx={{ mb: 1, opacity: 0.7 }}>
                  Linia {nr}
                </Typography>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      md: '1fr 1.2fr 0.7fr 0.7fr 0.8fr',
                    },
                    gap: 1.5,
                    alignItems: 'center',
                  }}
                >
                  <TextField
                    size="small"
                    label="Data"
                    type="date"
                    value={row.data}
                    onChange={(e) => handleRowChange(i, 'data', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    size="small"
                    label="Descriere"
                    value={row.descriere}
                    onChange={(e) =>
                      handleRowChange(i, 'descriere', e.target.value)
                    }
                    placeholder="Ex: Ore normale / Bonus / Avans"
                  />
                  <TextField
                    size="small"
                    label="Cant."
                    placeholder="0"
                    inputMode="decimal"
                    value={row.cantitate}
                    onChange={(e) =>
                      handleRowChange(i, 'cantitate', e.target.value)
                    }
                  />
                  <TextField
                    size="small"
                    label="Preț"
                    placeholder="0.00"
                    inputMode="decimal"
                    value={row.pret}
                    onChange={(e) => handleRowChange(i, 'pret', e.target.value)}
                  />
                  <TextField
                    size="small"
                    label="Sumă"
                    value={row.suma}
                    InputProps={{ readOnly: true }}
                  />
                </Box>
              </Box>
            );
          })}

          {/* TOTAL pe rând nou */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <TextField
              size="small"
              label="Total"
              value={total.toFixed(2)}
              InputProps={{ readOnly: true }}
              sx={{ width: 220 }}
            />
          </Box>

          {/* Acțiuni linii */}
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'center',
              mb: 2,
              flexWrap: 'wrap',
            }}
          >
            <Button variant="contained" onClick={addRow} disabled={!canAddRow}>
              Adaugă linie
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={removeLastRow}
              disabled={!canRemoveRow}
            >
              Șterge linia
            </Button>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
          >
            {loading ? 'Se salvează…' : 'Salvează salarizarea'}
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severitate}
          onClose={closeSnackbar}
          sx={{ width: '100%' }}
        >
          {snackbar.mesaj}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default CreareSalarizare;
