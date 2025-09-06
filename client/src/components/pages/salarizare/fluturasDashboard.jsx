// src/pages/profil/ProfilSalarizareUltima.jsx
import React, { useEffect, useState, useContext, useMemo } from 'react';
import axios from 'axios';
import {
  Paper,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableFooter,
  TableContainer,
  Box,
  CircularProgress,
  Alert,
  Container,
  Divider,
  Stack,
  Chip,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { API_LINK } from '../../../ApiLink';
import { UserContext } from '../../../context/UserContext';

const RANGE = Array.from({ length: 20 }, (_, i) => i + 1);

function formatNumber(n) {
  if (n === null || n === undefined || n === '') return '';
  const v = Number(n);
  if (Number.isNaN(v)) return '';
  return new Intl.NumberFormat('ro-RO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(v);
}

function formatDateDDMMYYYY(value) {
  if (!value) return '';
  const s = String(value).trim();
  const first10 = s.length >= 10 ? s.slice(0, 10) : s;
  const m = first10.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  if (/^\d{2}-\d{2}-\d{4}$/.test(s)) return s;
  const d = new Date(s);
  if (!isNaN(d)) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }
  return s;
}

// extrage un posibil employeeId dintr-un rând venit din backend
function extractEmployeeId(row) {
  if (!row) return null;
  const candidates = [
    row.angajat_id,
    row.angajatId,
    row.angajatID,
    row.angajat?.id,
    row.angajat,
    row.employee_id,
  ];
  for (const c of candidates) {
    if (c == null) continue;
    if (typeof c === 'object' && c?.id != null) {
      const num = Number(c.id);
      if (Number.isFinite(num)) return num;
    }
    if (typeof c === 'string') {
      const m = c.match(/\d+/);
      if (m) {
        const num = Number(m[0]);
        if (Number.isFinite(num)) return num;
      }
    }
    const num = Number(c);
    if (Number.isFinite(num)) return num;
  }
  return null;
}

export default function ProfilSalarizareUltima() {
  const { utilizator } = useContext(UserContext);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // <600px

  // ⚠️ paranteze pentru ?? cu ||
  const currentEmployeeId =
    (utilizator?.id ??
      (typeof window !== 'undefined'
        ? Number(window.localStorage.getItem('angajat_id'))
        : null)) ||
    null;

  const [loading, setLoading] = useState(false);
  const [eroare, setEroare] = useState('');
  const [ultima, setUltima] = useState(null);

  useEffect(() => {
    const run = async () => {
      if (!currentEmployeeId) return;
      setLoading(true);
      setEroare('');
      try {
        // 1) încercare server-side (ideal)
        const url = `${API_LINK}/salarizare?angajat_id=${currentEmployeeId}&limit=1`;
        const res = await axios.get(url);
        const first = Array.isArray(res.data) ? res.data[0] : res.data;

        const matchesServer =
          extractEmployeeId(first) === Number(currentEmployeeId);
        if (first && matchesServer) {
          setUltima(first);
          return;
        }

        // 2) fallback client-side: ia mai multe și filtrează local
        const urlAll = `${API_LINK}/salarizare?limit=200&order=desc`;
        const resAll = await axios.get(urlAll);
        const rows = Array.isArray(resAll.data)
          ? resAll.data
          : resAll.data
          ? [resAll.data]
          : [];
        const mine = rows.filter(
          (r) => extractEmployeeId(r) === Number(currentEmployeeId)
        );

        if (mine.length > 0) {
          mine.sort((a, b) => {
            const byId = (Number(b.id) || 0) - (Number(a.id) || 0);
            if (byId !== 0) return byId;
            const t = (x) => new Date(x || 0).getTime();
            const byCreated = t(b.created_at) - t(a.created_at);
            if (byCreated !== 0) return byCreated;
            return t(b.updated_at) - t(a.updated_at);
          });
          setUltima(mine[0]);
        } else {
          setUltima(null);
        }
      } catch (e) {
        setEroare(e?.response?.data?.mesaj || 'Eroare la încărcare.');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [currentEmployeeId]);

  const linii = useMemo(() => {
    if (!ultima) return [];
    const out = [];
    RANGE.forEach((n) => {
      const descriere = ultima[`descriere${n}`];
      const cantitate = ultima[`cantitate${n}`];
      const pret = ultima[`pret${n}`];
      const suma = ultima[`suma${n}`];
      const data = ultima[`data${n}`];

      const hasAny =
        (descriere ?? '').toString().trim() !== '' ||
        (cantitate ?? '').toString() !== '' ||
        (pret ?? '').toString() !== '' ||
        (suma ?? '').toString() !== '' ||
        (data ?? '').toString().trim() !== '';

      if (hasAny) {
        let sumaNum = null;
        if ((suma ?? '').toString() !== '') {
          const v = Number(suma);
          sumaNum = Number.isFinite(v) ? v : null;
        } else if (
          Number.isFinite(Number(cantitate)) &&
          Number.isFinite(Number(pret))
        ) {
          sumaNum = Number(cantitate) * Number(pret);
        }

        out.push({
          data: formatDateDDMMYYYY(data || ''),
          descriere: descriere || '',
          cantitate: Number.isFinite(Number(cantitate))
            ? Number(cantitate)
            : '',
          pret: Number.isFinite(Number(pret)) ? Number(pret) : '',
          suma: sumaNum,
        });
      }
    });
    return out;
  }, [ultima]);

  const total = useMemo(
    () =>
      linii.reduce(
        (acc, r) =>
          acc + (Number.isFinite(Number(r.suma)) ? Number(r.suma) : 0),
        0
      ),
    [linii]
  );

  return (
    <Container
      sx={{
        mt: 4,
        width: '100%',
        maxWidth: 'lg !important',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2.5, lg: 4 },
          borderRadius: 3,
          background: '#fff',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>
            Ultima salarizare
          </Typography>
          {ultima?.angajat && (
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              — {ultima.angajat}
            </Typography>
          )}
        </Box>

        {!currentEmployeeId && (
          <Alert severity="info">
            Nu am găsit ID-ul utilizatorului curent.
          </Alert>
        )}

        {currentEmployeeId && loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {currentEmployeeId && !loading && eroare && (
          <Alert severity="error">{eroare}</Alert>
        )}

        {currentEmployeeId && !loading && !eroare && !ultima && (
          <Alert severity="info">
            Nu există nicio înregistrare de salarizare pentru utilizatorul
            curent.
          </Alert>
        )}

        {currentEmployeeId &&
          !loading &&
          !eroare &&
          ultima &&
          linii.length === 0 && (
            <Alert severity="info">
              În ultima înregistrare nu există linii completate.
            </Alert>
          )}

        {currentEmployeeId && !loading && !eroare && linii.length > 0 && (
          <>
            {isMobile ? (
              // === Mobile: carduri compacte, nu mai iese din ecran ===
              <Box>
                <Stack spacing={1.25}>
                  {linii.map((r, idx) => (
                    <Paper
                      key={idx}
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        display: 'grid',
                        gridTemplateColumns: '1fr auto',
                        rowGap: 0.5,
                        columnGap: 1.5,
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{ gridColumn: '1 / -1' }}
                      >
                        {r.descriere || '—'}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.7 }}>
                        Data
                      </Typography>
                      <Typography variant="body2" sx={{ textAlign: 'right' }}>
                        {r.data || ''}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.7 }}>
                        Cantitate
                      </Typography>
                      <Typography variant="body2" sx={{ textAlign: 'right' }}>
                        {formatNumber(r.cantitate)}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.7 }}>
                        Preț
                      </Typography>
                      <Typography variant="body2" sx={{ textAlign: 'right' }}>
                        {formatNumber(r.pret)}
                      </Typography>
                      <Divider sx={{ gridColumn: '1 / -1', my: 0.5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        Sumă
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ textAlign: 'right', fontWeight: 700 }}
                      >
                        {formatNumber(r.suma)}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>

                <Box
                  sx={{ mt: 1.5, display: 'flex', justifyContent: 'flex-end' }}
                >
                  <Chip
                    label={`Total: ${formatNumber(total)}`}
                    variant="outlined"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>
              </Box>
            ) : (
              // === Desktop: tabel în container cu scroll orizontal safe ===
              <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>Data</TableCell>
                      <TableCell>Descriere</TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        Cantitate
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        Preț
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        Sumă
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {linii.map((r, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell>{r.data || ''}</TableCell>
                        <TableCell
                          sx={{
                            maxWidth: 420,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={r.descriere}
                        >
                          {r.descriere}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(r.cantitate)}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(r.pret)}
                        </TableCell>
                        <TableCell align="right">
                          {formatNumber(r.suma)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell />
                      <TableCell />
                      <TableCell />
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Total
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        {formatNumber(total)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </TableContainer>
            )}
          </>
        )}
      </Paper>
    </Container>
  );
}
