import { useEffect, useState, useContext } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  LinearProgress,
  Button,
  Avatar,
  Chip,
  Stack,
  Divider,
} from '@mui/material';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink';
import { UserContext } from '../../../context/UserContext';

function InformatiiPersonaleCard() {
  const { utilizator } = useContext(UserContext);
  const [angajat, setAngajat] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!utilizator?.id) return;
    setLoading(true);
    axios
      .get(`${API_LINK}/angajati/${utilizator.id}`)
      .then((res) => setAngajat(res.data))
      .catch((err) => console.error('Eroare la încărcarea angajatului:', err))
      .finally(() => setLoading(false));
  }, [utilizator]);

  if (!utilizator) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ textAlign: 'center' }}></Typography>
      </Container>
    );
  }
  function InfoRow({ label, value }) {
    return (
      <Box sx={{ mb: 1 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 600 }}>{value || '—'}</Typography>
      </Box>
    );
  }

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
        <Typography sx={{ fontWeight: 700, mb: 1.5 }}>
          Informații personale
        </Typography>
        <Divider />
        {loading ? (
          'Se încarcă...'
        ) : (
          <Box>
            <InfoRow label="Cod angajat" value={angajat.cod_angajat} />
            <InfoRow label="Funcția" value={angajat.functie} />
            <InfoRow label="Telefon" value={angajat.telefon} />
            <InfoRow label="Email" value={angajat.email} />
            <InfoRow label="Județ" value={angajat.judet} />
            <InfoRow label="Adresă" value={angajat.adresa_domiciliu} />
            <InfoRow
              label="Copii în întreținere"
              value={angajat.copii_intretinere}
            />
            <InfoRow
              label="Data nașterii"
              value={
                angajat.data_nasterii
                  ? new Date(angajat.data_nasterii).toISOString().slice(0, 10)
                  : 'N/A'
              }
            />
          </Box>
        )}
      </Paper>
    </Container>
  );
}

export default InformatiiPersonaleCard;
