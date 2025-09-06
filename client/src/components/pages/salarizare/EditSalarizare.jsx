// src/pages/salarizare/EditareSalarizare.jsx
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
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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

const normalizeNum = (v) =>
  v === '' || v === null || v === undefined ? '' : String(v).replace(',', '.');

function EditareSalarizare() {
  const navigate = useNavigate();
  const { id } = useParams(); // <-- /salarizare/edit/:id

  const [angajati, setAngajati] = useState([]);
  const [angajatId, setAngajatId] = useState('');
  const [rows, setRows] = useState([emptyRow()]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [stergeRestul] = useState(false); // setează NULL pentru liniile rămase peste numărul din UI

  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  const closeSnackbar = () => setSnackbar((p) => ({ ...p, open: false }));

  // ==== Încarcă angajați + înregistrarea de editat
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [angRes, salRes] = await Promise.all([
          axios.get(`${API_LINK}/angajati`),
          axios.get(`${API_LINK}/salarizare/${id}`),
        ]);

        if (!mounted) return;

        const angs = Array.isArray(angRes.data) ? angRes.data : [];
        setAngajati(angs);

        const rec = salRes.data || {}; // { angajat_id, descriere1..20, cantitate1..20, pret1..20, suma1..20, data1..20, ... }
        setAngajatId(rec.angajat_id ?? '');

        // transformă recordul în array de rows
        const tmp = [];
        let lastIdxWithSomething = 0;
        for (let n = 1; n <= MAX_ROWS; n++) {
          const r = {
            data: rec[`data${n}`] ? String(rec[`data${n}`]).split('T')[0] : '',
            descriere: rec[`descriere${n}`] ?? '',
            cantitate:
              rec[`cantitate${n}`] === null ||
              rec[`cantitate${n}`] === undefined
                ? ''
                : String(rec[`cantitate${n}`]),
            pret:
              rec[`pret${n}`] === null || rec[`pret${n}`] === undefined
                ? ''
                : String(rec[`pret${n}`]),
            suma:
              rec[`suma${n}`] === null || rec[`suma${n}`] === undefined
                ? ''
                : String(rec[`suma${n}`]),
          };

          // detectează dacă linia are ceva completat
          const hasAny =
            (r.data && r.data !== '') ||
            (r.descriere && r.descriere !== '') ||
            (r.cantitate !== '' && r.cantitate !== null) ||
            (r.pret !== '' && r.pret !== null) ||
            (r.suma !== '' && r.suma !== null);

          if (hasAny) lastIdxWithSomething = n;
          tmp.push(r);
        }

        // păstrează în UI doar până la ultima linie cu ceva, minim 1
        const visibleCount = Math.max(lastIdxWithSomething, 1);
        setRows(tmp.slice(0, visibleCount));
      } catch (err) {
        setSnackbar({
          open: true,
          mesaj:
            err?.response?.data?.mesaj ||
            'Eroare la încărcarea salarizării pentru editare.',
          severitate: 'error',
        });
      } finally {
        setFetching(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [API_LINK, id]);

  const canAddRow = rows.length < MAX_ROWS;
  const canRemoveRow = rows.length > MIN_ROWS;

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

  // ==== Validare minimă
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

  // ==== Build payload pentru PUT
  // Notă: sanitizeUpdate din backend știe să seteze NULL când primește ''/null.
  const buildUpdatePayload = () => {
    const payload = { angajat_id: Number(angajatId) };

    // liniile vizibile în UI
    for (let i = 0; i < rows.length; i++) {
      const idx = i + 1;
      const row = rows[i];
      if (!row) continue;

      // trimitem doar ce e prezent; dacă e string gol, lăsăm să fie gol (backend va decide NULL)
      if (row.descriere !== undefined)
        payload[`descriere${idx}`] = row.descriere;
      if (row.data !== undefined) payload[`data${idx}`] = row.data;

      const q = row.cantitate === '' ? '' : Number(row.cantitate);
      const p = row.pret === '' ? '' : Number(row.pret);
      const s = row.suma === '' ? '' : Number(row.suma);

      payload[`cantitate${idx}`] = q;
      payload[`pret${idx}`] = p;
      payload[`suma${idx}`] = s;
    }

    // opțional: curățăm restul liniilor (setăm NULL) dacă userul bifează opțiunea
    if (stergeRestul) {
      for (let i = rows.length + 1; i <= MAX_ROWS; i++) {
        payload[`descriere${i}`] = '';
        payload[`data${i}`] = '';
        payload[`cantitate${i}`] = '';
        payload[`pret${i}`] = '';
        payload[`suma${i}`] = '';
      }
    }

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const payload = buildUpdatePayload();
      const res = await axios.put(`${API_LINK}/salarizare/${id}`, payload);

      setSnackbar({
        open: true,
        mesaj: res?.data?.mesaj || 'Salarizare actualizată cu succes!',
        severitate: 'success',
      });

      setTimeout(() => navigate('/salarizare'), 800);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj:
          error?.response?.data?.mesaj ||
          'Eroare la actualizare. Încearcă din nou.',
        severitate: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // ==== UI
  return (
    <Container maxWidth="lg">
      <Paper elevation={3} sx={{ p: 4, mt: 5, maxWidth: '1200px', mx: 'auto' }}>
        <Typography variant="h5" align="center" gutterBottom>
          Editează salarizare #{id}
        </Typography>

        {fetching ? (
          <Typography align="center" sx={{ opacity: 0.7 }}>
            Se încarcă...
          </Typography>
        ) : (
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
                      onChange={(e) =>
                        handleRowChange(i, 'data', e.target.value)
                      }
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
                      onChange={(e) =>
                        handleRowChange(i, 'pret', e.target.value)
                      }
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

            {/* TOTAL */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              {/* <FormControlLabel
                control={
                  <Checkbox
                    checked={stergeRestul}
                    onChange={(e) => setStergeRestul(e.target.checked)}
                  />
                }
              />{' '} */}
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
              <Button
                variant="contained"
                onClick={addRow}
                disabled={!canAddRow}
              >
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
              <Box sx={{ flex: 1 }} />
              <Button
                variant="outlined"
                onClick={() => navigate('/salarizare')}
              >
                Anulează
              </Button>
              <Button type="submit" variant="contained" disabled={loading}>
                {loading ? 'Se salvează…' : 'Salvează modificările'}
              </Button>
            </Box>
          </Box>
        )}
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

export default EditareSalarizare;
