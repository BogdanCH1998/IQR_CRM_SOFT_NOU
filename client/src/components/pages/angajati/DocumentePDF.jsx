import { useEffect, useState, useContext, useMemo } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  LinearProgress,
  Button,
  Chip,
  Stack,
  Card,
  CardContent,
  CardHeader,
} from '@mui/material';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink';
import { UserContext } from '../../../context/UserContext';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

const CATEGORII_DOCUMENTE = {
  'Documente atașate': [
    'carte_identitate',
    'certificat_nastere',
    'certificat_casatorie',
    'adeverinta_medicala',
    'cazier_judiciar',
    'diplome_studii',
    'cv',
    'iban',
    'cerere_angajare',
  ],
  'Chestionare și teste': ['chestionar_candidat', 'test_psihologic'],
  'Regulamente și Politici Interne': [
    'roi',
    'ccm',
    'politica_confidentialitate',
    'politica_echipamente',
    'ghid_comportament',
    'nota_informare',
    'declaratie_confidentialitate',
  ],
  'Documente cu valabilitate': [
    'medicina_muncii',
    'protectia_muncii',
    'diploma_igiena',
    'diploma_curatenie',
  ],
  Contracte: ['contract_munca', 'acte_aditionale', 'fisa_postului'],
};

function DocumentePDF() {
  const { utilizator } = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [angajat, setAngajat] = useState(null);

  useEffect(() => {
    if (!utilizator?.id) return;
    setLoading(true);
    axios
      .get(`${API_LINK}/angajati/${utilizator.id}`)
      .then((res) => setAngajat(res.data))
      .catch((err) => console.error('Eroare la încărcarea angajatului:', err))
      .finally(() => setLoading(false));
  }, [utilizator]);

  // Map {camp -> url|null}
  const docMap = useMemo(() => {
    if (!angajat) return {};
    const out = {};
    Object.values(CATEGORII_DOCUMENTE)
      .flat()
      .forEach((field) => {
        const v = angajat[field];
        out[field] = v && String(v).trim() !== '' ? String(v) : null;
      });
    return out;
  }, [angajat]);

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
    <Container sx={{ mt: 4, width: '100%', maxWidth: 'lg !important' }}>
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2.5, lg: 4 },
          borderRadius: 3,
        }}
      >
        <Stack spacing={3}>
          {/* Header general + progres total */}

          {loading ? (
            <LinearProgress />
          ) : (
            <>
              {/* === CATEGORII CA SECȚIUNI CLARE === */}
              <Stack spacing={2}>
                {Object.entries(CATEGORII_DOCUMENTE).map(
                  ([categorie, fields]) => {
                    const have = fields.filter((f) => docMap[f]).length;
                    const catProgress = Math.round(
                      (have / fields.length) * 100
                    );

                    return (
                      <Card
                        key={categorie}
                        variant="outlined"
                        sx={{
                          borderRadius: 3,
                          overflow: 'hidden',
                          bgcolor: 'background.paper',
                        }}
                      >
                        <CardHeader
                          title={
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                                flexWrap: 'wrap',
                              }}
                            >
                              <Typography
                                variant="subtitle1"
                                sx={{ fontWeight: 700 }}
                              >
                                {categorie}
                              </Typography>
                              <Chip
                                size="small"
                                label={`${have}/${fields.length}`}
                                color={
                                  have === fields.length ? 'success' : 'default'
                                }
                              />
                            </Box>
                          }
                          sx={{
                            pb: 0,
                            '& .MuiCardHeader-content': { overflow: 'hidden' },
                          }}
                        />
                        <CardContent sx={{ pt: 2 }}>
                          <Grid container spacing={1.5}>
                            {fields.map((tip) => {
                              const url = docMap[tip];
                              return (
                                <Grid item xs={12} sm={6} md={4} key={tip}>
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: 1.5,
                                      p: 1.25,
                                      borderRadius: 2,
                                      bgcolor: url ? 'action.hover' : '#ffe5e5',
                                    }}
                                  >
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        textTransform: 'capitalize',
                                        pr: 1,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                      }}
                                      title={tip.replaceAll('_', ' ')}
                                    >
                                      {tip.replaceAll('_', ' ')}
                                    </Typography>

                                    {url ? (
                                      <Button
                                        size="small"
                                        href={url}
                                        target="_blank"
                                        rel="noreferrer"
                                        endIcon={
                                          <OpenInNewIcon
                                            sx={{ fontSize: 18 }}
                                          />
                                        }
                                      >
                                        Deschide
                                      </Button>
                                    ) : (
                                      <Typography
                                        variant="caption"
                                        sx={{ color: 'red', fontWeight: 600 }}
                                      >
                                        Nu este încărcat
                                      </Typography>
                                    )}
                                  </Box>
                                </Grid>
                              );
                            })}
                          </Grid>

                          {/* Mic progres pe categorie (opțional, dar util vizual) */}
                          <Box sx={{ mt: 2 }}>
                            <LinearProgress
                              variant="determinate"
                              value={catProgress}
                              sx={{
                                height: 6,
                                borderRadius: 1.5,
                                bgcolor: 'rgba(0,0,0,0.06)',
                                '& .MuiLinearProgress-bar': {
                                  borderRadius: 1.5,
                                },
                              }}
                            />
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                mt: 0.5,
                              }}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                Progres categorie
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {catProgress}%
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    );
                  }
                )}
              </Stack>
            </>
          )}
        </Stack>
      </Paper>
    </Container>
  );
}

export default DocumentePDF;
