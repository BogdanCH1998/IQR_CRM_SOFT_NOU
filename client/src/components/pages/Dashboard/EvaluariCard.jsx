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
  Slider,
  Divider,
} from '@mui/material';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink';
import { UserContext } from '../../../context/UserContext';

function EvaluariCard() {
  const { utilizator } = useContext(UserContext);
  const [angajat, setAngajat] = useState(null);
  const [loading, setLoading] = useState(true);

  const evaluariCol1 = [
    'viteza',
    'respectare_sarcini',
    'punctualitate',
    'autonomie',
    'inteligenta',
  ];
  const evaluariCol2 = [
    'atitudine_profesionala',
    'comunicare',
    'prezenta_fizica',
    'spirit_de_echipa',
    'loialitate',
  ];
  const evaluariCol3 = ['nota_finala'];

  const renderSlider = (field) => (
    <Box key={field} mb={2.5}>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 0.5 }}>
        {field.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
      </Typography>
      <Slider
        value={Number(angajat[field]) || 0}
        min={0}
        max={10}
        step={1}
        valueLabelDisplay="on"
        sx={{
          height: 8,
          '& .MuiSlider-rail': { opacity: 0.25 },
          '& .MuiSlider-thumb': {
            boxShadow: 0,
          },
          '& .MuiSlider-valueLabel': {
            top: 26,
            background: 'transparent',
            fontWeight: 700,
          },
        }}
      />
    </Box>
  );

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
  function EvaluariCard({ label, value }) {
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
        <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Evaluări </Typography>
        <Divider />
        {loading ? (
          'Se încarcă...'
        ) : (
          <Box>
            {' '}
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                {evaluariCol1.map(renderSlider)}
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                {evaluariCol2.map(renderSlider)}
              </Grid>
              <Grid size={{ xs: 12 }}>{evaluariCol3.map(renderSlider)}</Grid>
            </Grid>
          </Box>
        )}
      </Paper>
    </Container>
  );
}

export default EvaluariCard;
