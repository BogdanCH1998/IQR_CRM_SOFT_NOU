import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Grid,
  Avatar,
  Card,
  CardHeader,
  CardContent,
  Divider,
  Stack,
  Chip,
  LinearProgress,
  IconButton,
  Link as MuiLink,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { API_LINK } from '../../../ApiLink';

const evaluareFields = [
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
];

// --- CATEGORII DOCUMENTE ---
const DOC_CATEGORIES = {
  Identitate: [
    'carte_identitate',
    'certificat_nastere',
    'certificat_casatorie',
    'cazier_judiciar',
    'iban',
  ],
  Medical: [
    'adeverinta_medicala',
    'medicina_muncii',
    'protectia_muncii',
    'diploma_igiena',
    'diploma_curatenie',
    'test_psihologic',
  ],
  'HR & Conformitate': [
    'roi',
    'ccm',
    'politica_confidentialitate',
    'politica_echipamente',
    'ghid_comportament',
    'nota_informare',
    'declaratie_confidentialitate',
    'chestionar_candidat',
  ],
  'Contract & CV': [
    'contract_munca',
    'acte_aditionale',
    'fisa_postului',
    'cerere_angajare',
    'diplome_studii',
    'cv',
  ],
};

function EditAngajat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [angajat, setAngajat] = useState(null);
  const [imagine, setImagine] = useState(null);
  const [preview, setPreview] = useState(null);

  // liste utile
  const allDocFields = useMemo(() => Object.values(DOC_CATEGORIES).flat(), []);

  useEffect(() => {
    axios
      .get(`${API_LINK}/angajati/${id}`)
      .then((res) => {
        setAngajat(res.data);
        if (res.data.imagine_profil) {
          setPreview(res.data.imagine_profil);
        }
      })
      .catch((err) => console.error('Eroare la preluare angajat:', err));
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const updatedValue = type === 'number' ? Number(value) : value;

    setAngajat((prev) => {
      const updated = { ...prev, [name]: updatedValue };

      if (evaluareFields.includes(name)) {
        const suma = evaluareFields.reduce(
          (acc, field) => acc + (Number(updated[field]) || 0),
          0
        );
        const media = (suma / evaluareFields.length).toFixed(2);
        updated.nota_finala = media;
      }

      return updated;
    });
  };

  const handleImagineChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagine(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleDocumentUpload = async (e, tip_document) => {
    const file = e.target.files[0];
    if (!file || !tip_document) return;

    const formData = new FormData();
    formData.append('document', file);
    formData.append('tip_document', tip_document);

    try {
      const res = await axios.post(
        `${API_LINK}/angajati/upload-pdf/${id}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      setAngajat((prev) => ({
        ...prev,
        [tip_document]: res.data.link,
      }));
    } catch (err) {
      console.error(`Eroare la uploadul documentului '${tip_document}':`, err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let linkImagine = angajat.imagine_profil;

      if (imagine) {
        const formData = new FormData();
        formData.append('imagine', imagine);

        const uploadRes = await axios.post(
          `${API_LINK}/angajati/upload`,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          }
        );

        linkImagine = uploadRes.data.link;
      }

      const actualizat = {
        ...angajat,
        imagine_profil: linkImagine,
      };

      await axios.put(`${API_LINK}/angajati/${id}`, actualizat);
      navigate('/angajati');
    } catch (err) {
      console.error('Eroare la actualizare:', err);
    }
  };

  // --- Progres documente (optional vizual) ---
  const docProgress = useMemo(() => {
    if (!angajat) return 0;
    const completate = allDocFields.filter((f) => {
      const val = angajat[f];
      return val !== null && val !== '' && val !== undefined;
    }).length;
    return Math.round((completate / allDocFields.length) * 100);
  }, [angajat, allDocFields]);

  if (!angajat) return <Typography sx={{ p: 2 }}>Se încarcă...</Typography>;

  // helper pentru etichete frumoase
  const labelize = (text) =>
    text.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <IconButton onClick={() => navigate(-1)} size="small">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>
          Editează Angajat
        </Typography>
      </Box>

      {/* Card profil + progres documente */}
      <Card sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <Box display="flex" justifyContent="center">
                <Avatar
                  src={preview || ''}
                  alt="Poză profil"
                  sx={{
                    width: { xs: 96, sm: 120 },
                    height: { xs: 96, sm: 120 },
                    border: '2px solid',
                    borderColor: 'divider',
                  }}
                />
              </Box>
              <Box mt={2} display="flex" justifyContent="center">
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<PhotoCameraIcon />}
                  component="label"
                >
                  Încarcă poză
                  <input
                    hidden
                    accept="image/*"
                    type="file"
                    onChange={handleImagineChange}
                  />
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12} sm={8} md={9}>
              <Stack spacing={1}>
                <Typography variant="subtitle2" color="text.secondary">
                  Progres documente
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={docProgress}
                  sx={{ height: 8, borderRadius: 999 }}
                />
                <Typography variant="body2" color="text.secondary">
                  {docProgress}% complet
                </Typography>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Informații generale */}
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader title="Informații generale" />
              <Divider />
              <CardContent>
                <Grid container spacing={2}>
                  {[
                    ['nume', 'Nume'],
                    ['prenume', 'Prenume'],
                    ['cod_angajat', 'Cod Angajat'],
                    ['sex', 'Sex'],
                    ['data_nasterii', 'Data Nașterii', 'date'],
                    ['cnp', 'CNP'],
                    ['adresa_domiciliu', 'Adresa Domiciliu'],
                    ['judet', 'Județ'],
                    ['stare_civila', 'Stare Civilă'],
                    ['grupa_sangvina', 'Grupa Sanguină'],
                    ['copii_intretinere', 'Copii întreținere', 'number'],
                  ].map(([name, label, type = 'text']) => (
                    <Grid item xs={12} sm={6} md={4} key={name}>
                      <TextField
                        name={name}
                        label={label}
                        fullWidth
                        type={type}
                        InputLabelProps={
                          type === 'date' ? { shrink: true } : {}
                        }
                        value={angajat[name] || ''}
                        onChange={handleChange}
                      />
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Evaluări */}
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader title="Evaluări" />
              <Divider />
              <CardContent>
                <Grid container spacing={2}>
                  {evaluareFields.map((field) => (
                    <Grid item xs={12} sm={6} md={4} key={field}>
                      <TextField
                        name={field}
                        label={labelize(field)}
                        type="number"
                        inputProps={{ min: 0, max: 10 }}
                        fullWidth
                        value={angajat[field] || 0}
                        onChange={handleChange}
                      />
                    </Grid>
                  ))}

                  <Grid item xs={12} sm={6} md={4}>
                    <TextField
                      name="nota_finala"
                      label="Notă finală"
                      type="number"
                      fullWidth
                      InputProps={{ readOnly: true }}
                      value={angajat.nota_finala || ''}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={8}>
                    <TextField
                      name="functie"
                      label="Funcția"
                      fullWidth
                      value={angajat.functie || ''}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      name="evenimente_negative"
                      label="Evenimente negative"
                      multiline
                      rows={3}
                      fullWidth
                      value={angajat.evenimente_negative || ''}
                      onChange={handleChange}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* DOCUMENTE PDF pe categorii */}
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader title="Documente PDF" />
              <Divider />
              <CardContent sx={{ p: { xs: 1, sm: 2 } }}>
                <Stack spacing={1}>
                  {Object.entries(DOC_CATEGORIES).map(([catName, fields]) => (
                    <Accordion
                      key={catName}
                      disableGutters
                      sx={{ borderRadius: 2, overflow: 'hidden' }}
                    >
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Typography fontWeight={600}>{catName}</Typography>
                          <Chip
                            size="small"
                            label={`${
                              fields.filter((f) => angajat[f]).length
                            }/${fields.length}`}
                            variant="outlined"
                          />
                        </Stack>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Grid container spacing={2}>
                          {fields.map((field) => {
                            const hasDoc = Boolean(angajat[field]);
                            return (
                              <Grid item xs={12} sm={6} md={4} key={field}>
                                <Paper
                                  variant="outlined"
                                  sx={{
                                    p: 1.5,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 1,
                                    height: '100%',
                                    borderRadius: 2,
                                  }}
                                >
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                  >
                                    <Typography
                                      variant="body2"
                                      fontWeight={600}
                                    >
                                      {labelize(field)}
                                    </Typography>
                                    <Chip
                                      size="small"
                                      icon={
                                        hasDoc ? (
                                          <CheckCircleOutlineIcon />
                                        ) : (
                                          <HighlightOffIcon />
                                        )
                                      }
                                      label={hasDoc ? 'Încărcat' : 'Neprezent'}
                                      color={hasDoc ? 'success' : 'default'}
                                      variant={hasDoc ? 'filled' : 'outlined'}
                                    />
                                  </Stack>

                                  <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                  >
                                    <Button
                                      variant="outlined"
                                      size="small"
                                      startIcon={<UploadFileIcon />}
                                      component="label"
                                      sx={{ flexShrink: 0 }}
                                    >
                                      Încarcă PDF
                                      <input
                                        hidden
                                        type="file"
                                        accept="application/pdf"
                                        onChange={(e) =>
                                          handleDocumentUpload(e, field)
                                        }
                                      />
                                    </Button>

                                    {hasDoc && (
                                      <MuiLink
                                        href={angajat[field]}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        underline="hover"
                                        sx={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 0.5,
                                        }}
                                      >
                                        <OpenInNewIcon fontSize="small" />
                                        Vezi document
                                      </MuiLink>
                                    )}
                                  </Stack>
                                </Paper>
                              </Grid>
                            );
                          })}
                        </Grid>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Salvare */}
          <Grid item xs={12}>
            <Button
              variant="contained"
              type="submit"
              fullWidth
              sx={{ py: 1.2, borderRadius: 2 }}
            >
              Salvează modificările
            </Button>
          </Grid>
        </Grid>
      </form>
    </Container>
  );
}

export default EditAngajat;
