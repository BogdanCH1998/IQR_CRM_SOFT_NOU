import { useEffect, useState, useContext } from 'react';
import {
  Container,
  Paper,
  Typography,
  Grid,
  Divider,
  Box,
  Slider,
} from '@mui/material';
import axios from 'axios';
import { API_LINK } from '../../ApiLink';
import { UserContext } from '../../context/UserContext';

function Dashboard() {
  const { utilizator } = useContext(UserContext);
  const [angajat, setAngajat] = useState(null);

  useEffect(() => {
    if (!utilizator?.id) return;

    axios
      .get(`${API_LINK}/angajati/${utilizator.id}`)
      .then((res) => setAngajat(res.data))
      .catch((err) => console.error('Eroare la încărcarea angajatului:', err));
  }, [utilizator]);

  if (!utilizator) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ textAlign: 'center' }}>
          Nu ești autentificat.
        </Typography>
      </Container>
    );
  }

  if (!angajat) return <Typography>Se încarcă datele...</Typography>;
  const campuriNecesare = [
    // 📄 Documente (25)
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

    // 👤 Date profil (16)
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

    // 🧠 Evaluări (10)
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

    // 📦 Altele (7)
    'functie',
    'carte_identitate', // poate ai dubluri!
    'cv', // sau altele în plus
    'iban', // sau în plus

    // ✅ Final: 58 în total
  ];

  const total = campuriNecesare.length;
  const completate = campuriNecesare.filter(
    (field) => angajat[field] && angajat[field].toString().trim() !== ''
  ).length;
  const procent = Math.round((completate / total) * 100);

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
    <Box key={field} mb={2}>
      <Typography gutterBottom>
        {field.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
      </Typography>
      <Slider
        value={Number(angajat[field]) || 0}
        min={0}
        max={10}
        step={1}
        valueLabelDisplay="on"
        sx={{
          '& .MuiSlider-valueLabel': {
            top: 25.5,
            backgroundColor: 'transparent', // ridică cercul deasupra thumb-ului
          },
        }}
      />
    </Box>
  );

  return (
    <Container sx={{ mt: 4, width: '85vw' }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
        >
          <Typography variant="h6">
            Bun venit, {angajat.prenume} {angajat.nume}
          </Typography>

          <Box sx={{ width: 240 }}>
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Profil complet: {procent}% ({completate}/{total})
            </Typography>
            <Box sx={{ width: '100%' }}>
              <Slider
                value={procent}
                min={0}
                max={100}
                disabled
                sx={{
                  color: procent === 100 ? 'success.main' : 'primary.main',
                  height: 8,
                  borderRadius: 4,
                }}
              />
            </Box>
          </Box>
        </Box>{' '}
        <Divider sx={{ my: 2 }} />
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 4 }}>
            {angajat.imagine_profil && (
              <Box
                display="flex"
                justifyContent="center"
                mb={2}
                sx={{
                  width: '100%',
                  maxWidth: { xs: 350, lg: 350 },
                  maxHeight: '300px',
                }}
              >
                <img
                  src={angajat.imagine_profil}
                  alt="Poza profil"
                  style={{ width: '100%', height: '30%', objectFit: 'cover' }}
                />
              </Box>
            )}
          </Grid>{' '}
          <Grid size={{ xs: 12, lg: 4 }}>
            {' '}
            {evaluariCol1.map(renderSlider)}
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>{evaluariCol2.map(renderSlider)}</Grid>
        </Grid>
        <Grid container spacing={2} justifyContent="flex-end">
          <Grid size={{ xs: 12, sm: 12 }}>
            {evaluariCol3.map(renderSlider)}
          </Grid>
        </Grid>{' '}
        <Typography variant="h6" gutterBottom>
          Informații personale
        </Typography>
        <Divider sx={{ my: 3 }} />
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 3 }}>
            <Typography>
              <strong>Cod angajat:</strong> {angajat.cod_angajat}
            </Typography>{' '}
            <Typography>
              <strong>Funcția:</strong> {angajat.functie}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, lg: 3 }}>
            {' '}
            <Typography>
              <strong>Telefon:</strong> {angajat.telefon}
            </Typography>{' '}
            <Typography>
              <strong>Email:</strong> {angajat.email}
            </Typography>{' '}
          </Grid>
          <Grid size={{ xs: 12, lg: 3 }}>
            {' '}
            <Typography>
              <strong>Județ:</strong> {angajat.judet}
            </Typography>{' '}
            <Typography>
              <strong>Adresă:</strong> {angajat.adresa_domiciliu}
            </Typography>
          </Grid>{' '}
          <Grid size={{ xs: 12, lg: 3 }}>
            {' '}
            <Typography>
              <strong>Copii întreținere:</strong> {angajat.copii_intretinere}
            </Typography>{' '}
            <Typography>
              <strong>Data nașterii:</strong>{' '}
              {angajat.data_nasterii
                ? new Date(angajat.data_nasterii).toISOString().slice(0, 10)
                : 'N/A'}
            </Typography>
          </Grid>
        </Grid>{' '}
        <Divider sx={{ my: 3 }} />
        <Typography variant="h6" gutterBottom>
          Evenimente negative
        </Typography>
        <Typography>
          {angajat.evenimente_negative || 'Niciun eveniment înregistrat'}
        </Typography>
      </Paper>
    </Container>
  );
}

export default Dashboard;
