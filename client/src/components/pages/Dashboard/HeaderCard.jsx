import { useEffect, useState, useContext, useMemo } from 'react';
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
} from '@mui/material';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink';
import { UserContext } from '../../../context/UserContext';

function HeaderCard() {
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

  const campuriNecesare = useMemo(
    () =>
      Array.from(
        new Set([
          // 📄 Documente
          'carte_identitate',
          'certificat_nastere',
          'certificat_casatorie',
          'adeverinta_medicala',
          'cazier_judiciar',
          'diplome_studii',
          'cv',
          'iban',
          'cerere_angajare',
          'chestionar_candidat',
          'test_psihologic',
          'roi',
          'ccm',
          'politica_confidentialitate',
          'politica_echipamente',
          'ghid_comportament',
          'nota_informare',
          'declaratie_confidentialitate',
          'medicina_muncii',
          'protectia_muncii',
          'diploma_igiena',
          'diploma_curatenie',
          'contract_munca',
          'acte_aditionale',
          'fisa_postului',
          // 👤 Profil
          'nume',
          'prenume',
          'prescurtare_nume',
          'email',
          'telefon',
          'cont_bancar',
          'cod_angajat',
          'sex',
          'data_nasterii',
          'cnp',
          'adresa_domiciliu',
          'judet',
          'stare_civila',
          'grupa_sangvina',
          'copii_intretinere',
          // 🧠 Evaluări
          'viteza',
          'respectare_sarcini',
          'punctualitate',
          'autonomie',
          'inteligenta',
          'atitudine_profesionala',
          'comunicare',
          'prezenta_fizica',
          'spirit_de_echipa',
          'loialitate',
          // 📦 Altele
          'functie',
        ])
      ),
    []
  );

  const total = campuriNecesare.length;

  const completate = useMemo(() => {
    if (!angajat) return 0;
    return campuriNecesare.filter((field) => {
      const val = angajat?.[field];
      return val !== null && val !== undefined && String(val).trim() !== '';
    }).length;
  }, [angajat, campuriNecesare]);

  const procent = total ? Math.round((completate / total) * 100) : 0;

  if (!utilizator) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ textAlign: 'center' }}>
          Nu ești autentificat.
        </Typography>
      </Container>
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
          background: 'linear-gradient(135deg, #E8FFE9 0%, #E7F7FF 100%)',
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, lg: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Box sx={{ mr: 2 }}>
                <Avatar
                  src={angajat?.imagine_profil || undefined}
                  alt={
                    `${angajat?.prenume ?? ''} ${angajat?.nume ?? ''}`.trim() ||
                    'Profil'
                  }
                  sx={{
                    width: 100,
                    height: 100,
                    border: '4px solid #fff',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
                    mb: 1.5,
                  }}
                />
              </Box>
              <Box>
                {' '}
                <Typography
                  variant="h5"
                  sx={{ color: '#000', fontWeight: 600 }}
                >
                  {loading
                    ? 'Se încarcă...'
                    : `${angajat?.prenume ?? ''} ${
                        angajat?.nume ?? ''
                      }`.trim() || '—'}
                </Typography>
                <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {new Date().toLocaleDateString('ro-RO', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Typography>
              </Box>
            </Box>
          </Grid>{' '}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
              >
                <Box>
                  <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                    Profil complet
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {completate}/{total} câmpuri • {procent}%
                  </Typography>
                </Box>
                <Chip
                  label={procent === 100 ? 'Profil complet' : 'În progres'}
                  color={procent === 100 ? 'success' : 'primary'}
                  sx={{ borderRadius: 999 }}
                />
              </Stack>
              <LinearProgress
                variant="determinate"
                value={procent}
                sx={{
                  mt: 2,
                  height: 10,
                  borderRadius: 999,
                  bgcolor: 'action.hover',
                  width: '100%', // <- important
                }}
              />{' '}
              <Button
                variant="contained"
                href="tel:+40773370940"
                sx={{
                  mt: 2,
                  borderRadius: 999,
                  textTransform: 'none',
                  fontWeight: 700,
                  background:
                    'linear-gradient(90deg, #8BE28F 0%, #69D1E1 100%)',
                  boxShadow: '0 8px 20px rgba(105,209,225,0.35)',
                  '&:hover': {
                    background:
                      'linear-gradient(90deg, #7BD781 0%, #58C2D4 100%)',
                  },
                }}
              >
                Cere Ajutor!
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
}

export default HeaderCard;
