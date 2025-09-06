import { useEffect, useState, useContext } from 'react';
import {
  Container,
  Paper,
  Typography,
  Divider,
  Box,
  Stack,
  Chip,
  Slider,
  LinearProgress,
  Avatar,
  IconButton,
  Button,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import VideoCameraFrontOutlinedIcon from '@mui/icons-material/VideoCameraFrontOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';

import axios from 'axios';
import { API_LINK } from '../../ApiLink';
import { UserContext } from '../../context/UserContext';

function Dashboard() {
  const { utilizator } = useContext(UserContext);
  const [angajat, setAngajat] = useState(null);
  const [tab, setTab] = useState(0);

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

  if (!angajat)
    return <Typography sx={{ m: 4 }}>Se încarcă datele...</Typography>;

  // ===== calcule progres =====
  const campuriNecesare = [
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
    'functie',
  ];
  const total = campuriNecesare.length;
  const completate = campuriNecesare.filter(
    (f) => angajat[f] && angajat[f].toString().trim() !== ''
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
            top: 28,
            background: 'transparent',
            fontWeight: 700,
          },
        }}
      />
    </Box>
  );

  // ===== mici helperi UI =====
  const PillIcon = ({ children, ...rest }) => (
    <IconButton
      size="large"
      {...rest}
      sx={{
        bgcolor: 'rgba(0,0,0,0.04)',
        borderRadius: 999,
        width: 48,
        height: 48,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        '&:hover': { bgcolor: 'rgba(0,0,0,0.08)' },
        ...rest.sx,
      }}
    >
      {children}
    </IconButton>
  );

  const Card = ({ children, sx }) => (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        bgcolor: 'background.paper',
        boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
        ...sx,
      }}
    >
      {children}
    </Paper>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'linear-gradient(180deg, #F6FFF7 0%, #F9FBFF 60%)',
        p: { xs: 2, md: 4 },
      }}
    >
      <Container maxWidth="lg" disableGutters>
        {/* ===== HEADER în stilul din mock ===== */}
        <Card
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 3,
            background: 'linear-gradient(135deg, #E8FFE9 0%, #E7F7FF 100%)',
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  src={angajat.imagine_profil || ''}
                  alt={`${angajat.prenume} ${angajat.nume}`}
                  sx={{
                    width: 84,
                    height: 84,
                    border: '4px solid #fff',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
                  }}
                />
                <Box>
                  <Typography
                    sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.1 }}
                  >
                    {angajat.prenume} {angajat.nume}
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
                    {new Date().toLocaleDateString('ro-RO', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                justifyContent={{ xs: 'space-between', md: 'flex-end' }}
              >
                <Stack direction="row" spacing={1}>
                  <PillIcon>
                    <PhoneOutlinedIcon />
                  </PillIcon>
                  <PillIcon>
                    <EventNoteOutlinedIcon />
                  </PillIcon>
                  <PillIcon>
                    <VideoCameraFrontOutlinedIcon />
                  </PillIcon>
                  <PillIcon>
                    <EmailOutlinedIcon />
                  </PillIcon>
                </Stack>

                <Button
                  variant="contained"
                  sx={{
                    ml: { md: 2 },
                    px: 3,
                    py: 1.2,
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
                  Upgrade Now
                </Button>

                <PillIcon sx={{ ml: 1 }}>
                  <SearchOutlinedIcon />
                </PillIcon>
              </Stack>
            </Grid>
          </Grid>

          {/* tabs în stil „pills” */}
          <Stack direction="row" spacing={1.2} sx={{ mt: 2 }} flexWrap="wrap">
            {['Summary', 'Details', 'Files', 'History'].map((t, i) => (
              <Chip
                key={t}
                label={t}
                onClick={() => setTab(i)}
                color={tab === i ? 'success' : 'default'}
                variant={tab === i ? 'filled' : 'outlined'}
                sx={{
                  borderRadius: 999,
                  px: 1.5,
                  bgcolor: tab === i ? 'rgba(139,226,143,0.25)' : undefined,
                }}
              />
            ))}
          </Stack>
        </Card>

        {/* ===== CONȚINUT: stânga (8) + dreapta (4) ===== */}
        <Grid container spacing={2}>
          {/* Coloana principală */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ mb: 2.5 }}>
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
                }}
              />
            </Card>

            <Card sx={{ mb: 2.5 }}>
              <Typography sx={{ fontWeight: 700, mb: 2 }}>Evaluări</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  {evaluariCol1.map(renderSlider)}
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  {evaluariCol2.map(renderSlider)}
                </Grid>
                <Grid size={{ xs: 12 }}>{evaluariCol3.map(renderSlider)}</Grid>
              </Grid>
            </Card>

            <Card>
              <Typography sx={{ fontWeight: 700, mb: 1.5 }}>
                Informații personale
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 3 }}>
                  <InfoRow label="Cod angajat" value={angajat.cod_angajat} />
                  <InfoRow label="Funcția" value={angajat.functie} />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <InfoRow label="Telefon" value={angajat.telefon} />
                  <InfoRow label="Email" value={angajat.email} />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <InfoRow label="Județ" value={angajat.judet} />
                  <InfoRow label="Adresă" value={angajat.adresa_domiciliu} />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <InfoRow
                    label="Copii întreținere"
                    value={angajat.copii_intretinere}
                  />
                  <InfoRow
                    label="Data nașterii"
                    value={
                      angajat.data_nasterii
                        ? new Date(angajat.data_nasterii)
                            .toISOString()
                            .slice(0, 10)
                        : 'N/A'
                    }
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />
              <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                Evenimente negative
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {angajat.evenimente_negative || 'Niciun eveniment înregistrat'}
              </Typography>
            </Card>
          </Grid>

          {/* Panou dreapta */}
          <Grid size={{ xs: 12, md: 4 }}>
            {/* Avatar mare (ca în vizual) */}
            <Card sx={{ mb: 2, textAlign: 'center', p: 3 }}>
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  mb: 2,
                }}
              >
                <Box
                  component="img"
                  src={angajat.imagine_profil || ''}
                  alt="Poza profil"
                  sx={{
                    width: { xs: 280, md: 280 },
                    height: { xs: 300, md: 300 },
                    objectFit: 'cover',
                    borderRadius: 4,
                    boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
                  }}
                />
              </Box>
              <Stack direction="row" spacing={1} justifyContent="center">
                <PillIcon>
                  <PhoneOutlinedIcon />
                </PillIcon>
                <PillIcon>
                  <EmailOutlinedIcon />
                </PillIcon>
              </Stack>
            </Card>

            {/* Boxul „Interested in…” */}
            <Card
              sx={{
                mb: 2,
                background: 'linear-gradient(180deg, #E5FFF1 0%, #EAF7FF 100%)',
              }}
            >
              <Typography sx={{ fontWeight: 800, mb: 1 }}>
                Interested in Burr Grinder
              </Typography>
              <Stack direction="row" spacing={1} mb={1.5}>
                <Chip size="small" label="Negotiation" variant="outlined" />
                <Chip size="small" label="Closed" variant="outlined" />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Potential profit
              </Typography>
              <Typography sx={{ fontSize: 28, fontWeight: 800, mb: 1.5 }}>
                $ 12,000
              </Typography>

              <List dense disablePadding>
                {[
                  'Client’s portrait',
                  'Successful similar cases',
                  'Successful similar cases',
                ].map((t) => (
                  <ListItem key={t} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 28, color: 'success.main' }}>
                      <CheckCircleOutlineIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primaryTypographyProps={{ fontSize: 13 }}
                      primary={t}
                    />
                  </ListItem>
                ))}
              </List>
            </Card>

            {/* Task list simplu */}
            <Card>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Task</Typography>
              <List dense>
                {[
                  'Send our proposal',
                  'Follow up call Friday 2:20pm',
                  'Prepare client summary',
                ].map((t, i) => (
                  <ListItem key={i} disableGutters>
                    <Checkbox
                      edge="start"
                      icon={<RadioButtonUncheckedIcon />}
                      checkedIcon={<CheckCircleOutlineIcon color="success" />}
                      tabIndex={-1}
                    />
                    <ListItemText primary={t} />
                  </ListItem>
                ))}
              </List>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

/* ———— componente mici pentru consistență ———— */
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

export default Dashboard;
