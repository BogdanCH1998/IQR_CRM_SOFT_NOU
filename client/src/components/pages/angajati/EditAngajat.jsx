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
  IconButton,
  Link as MuiLink,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  FormControl,
  InputLabel,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SaveIcon from '@mui/icons-material/Save';
import { useEffect, useState } from 'react';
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

const MAX_CLIENTI = 10;

function EditAngajat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [angajat, setAngajat] = useState(null);
  const [imagine, setImagine] = useState(null);
  const [preview, setPreview] = useState(null);

  // ==== NOU: state pentru clienți asignați / disponibili ====
  const [clienti, setClienti] = useState([]); // lista clienți activi la angajat
  const [summary, setSummary] = useState({
    clienti_activi: 0,
    locuri_libere: MAX_CLIENTI,
  });

  // dialog asignare
  const [assignOpen, setAssignOpen] = useState(false);
  const [disponibili, setDisponibili] = useState([]); // opțiuni de selectat
  const [search, setSearch] = useState('');
  const [loadingDisponibili, setLoadingDisponibili] = useState(false);
  const [selectati, setSelectati] = useState([]); // [{id, cod_client, nume, ...}]
  const [defaultRol, setDefaultRol] = useState('titular');
  const [defaultPrioritate, setDefaultPrioritate] = useState(0);

  // liste utile
  useEffect(() => {
    axios
      .get(`${API_LINK}/angajati/${id}`)
      .then((res) => {
        setAngajat(res.data);
        if (res.data.imagine_profil) setPreview(res.data.imagine_profil);
      })
      .catch((err) => console.error('Eroare la preluare angajat:', err));
  }, [id]);

  // NOU: încărcare clienți alocați + sumar
  const loadClienti = async () => {
    try {
      const [resLista, resSummary] = await Promise.all([
        axios.get(`${API_LINK}/angajati/${id}/clienti`),
        axios.get(`${API_LINK}/angajati/${id}/clienti/summary`),
      ]);
      setClienti(resLista.data || []);
      setSummary(
        resSummary.data || { clienti_activi: 0, locuri_libere: MAX_CLIENTI }
      );
    } catch (err) {
      console.error('Eroare la încărcarea clienților:', err);
    }
  };

  useEffect(() => {
    loadClienti();
  }, [id]);

  // NOU: încărcare clienți disponibili, cu căutare
  const fetchDisponibili = async (term = '') => {
    setLoadingDisponibili(true);
    try {
      const res = await axios.get(
        `${API_LINK}/angajati/${id}/clienti/disponibili`,
        { params: term ? { search: term } : {} }
      );
      setDisponibili(res.data || []);
    } catch (err) {
      console.error('Eroare la încărcarea clienților disponibili:', err);
    } finally {
      setLoadingDisponibili(false);
    }
  };

  useEffect(() => {
    if (!assignOpen) return;
    const t = setTimeout(() => fetchDisponibili(search), 300);
    return () => clearTimeout(t);
  }, [assignOpen, search]);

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
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      setAngajat((prev) => ({ ...prev, [tip_document]: res.data.link }));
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
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );

        linkImagine = uploadRes.data.link;
      }

      const actualizat = { ...angajat, imagine_profil: linkImagine };

      await axios.put(`${API_LINK}/angajati/${id}`, actualizat);
      navigate('/angajati');
    } catch (err) {
      console.error('Eroare la actualizare:', err);
    }
  };

  // ====== NOU: handlers pentru asignare / dezalocare / update meta ======
  const handleOpenAssign = () => {
    setAssignOpen(true);
    setSelectati([]);
    setSearch('');
    fetchDisponibili('');
  };

  const handleAssign = async () => {
    if (!selectati.length) return;
    const ids = selectati.map((c) => c.id);
    try {
      await axios.post(`${API_LINK}/angajati/${id}/clienti`, {
        clientIds: ids,
        rol: defaultRol,
        prioritate: Number(defaultPrioritate) || 0,
      });
      setAssignOpen(false);
      setSelectati([]);
      await loadClienti();
    } catch (err) {
      console.error('Eroare la asignare:', err);
    }
  };

  const handleDezalocare = async (clientId) => {
    try {
      await axios.delete(`${API_LINK}/angajati/${id}/clienti/${clientId}`);
      await loadClienti();
    } catch (err) {
      console.error('Eroare la dezalocare:', err);
    }
  };

  const handleUpdateRol = async (clientId, rol) => {
    try {
      await axios.put(`${API_LINK}/angajati/${id}/clienti/${clientId}`, {
        rol,
      });
      await loadClienti();
    } catch (err) {
      console.error('Eroare la actualizare rol:', err);
    }
  };

  const handleUpdatePrioritate = async (clientId, prioritate) => {
    try {
      await axios.put(`${API_LINK}/angajati/${id}/clienti/${clientId}`, {
        prioritate: Number(prioritate) || 0,
      });
      await loadClienti();
    } catch (err) {
      console.error('Eroare la actualizare prioritate:', err);
    }
  };

  if (!angajat) return <Typography sx={{ p: 2 }}>Se încarcă...</Typography>;

  // helper pentru etichete frumoase
  const labelize = (text) =>
    text.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      {/* Card profil */}
      <Grid container spacing={3} alignItems="center">
        <Grid item xs={12} lg={12}>
          <Box sx={{ display: 'flex', mb: 2, mt: 2 }}>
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
                sx={{ ml: 2 }}
                variant="text"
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
          </Box>
        </Grid>
      </Grid>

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
                    ['cod_angajat', 'Cod Angajat'],
                    ['nume', 'Nume'],
                    ['prenume', 'Prenume'],
                    ['functie', 'Funcția'],
                    ['cnp', 'CNP'],
                    ['sex', 'Sex'],
                    ['adresa_domiciliu', 'Adresa Domiciliu'],
                    ['judet', 'Județ'],
                    ['stare_civila', 'Stare Civilă'],
                    ['grupa_sangvina', 'Grupa Sanguină'],
                    ['copii_intretinere', 'Copii întreținere', 'number'],
                    ['cont_bancar', 'Cont Bancar'],
                    ['data_nasterii', 'Data Nașterii', 'date'],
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
                    <Grid item xs={12} lg={8} key={field}>
                      <TextField
                        name={field}
                        label={labelize(field)}
                        type="number"
                        inputProps={{ min: 0, max: 10 }}
                        fullWidth
                        size="small"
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
                  <Grid item xs={12}>
                    <TextField
                      name="evenimente_negative"
                      label="Evenimente"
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

          {/* === NOU: Clienți asignați === */}
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader
                title={
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="h6">Clienți asignați</Typography>
                    <Chip
                      label={`${summary.clienti_activi || 0}/${MAX_CLIENTI}`}
                      color={
                        summary.clienti_activi === MAX_CLIENTI
                          ? 'warning'
                          : 'default'
                      }
                      size="small"
                    />
                  </Stack>
                }
                action={
                  <Tooltip title="Asignează clienți">
                    <span>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={handleOpenAssign}
                        disabled={(summary.clienti_activi || 0) >= MAX_CLIENTI}
                      >
                        Asignează client
                      </Button>
                    </span>
                  </Tooltip>
                }
              />
              <Divider />
              <CardContent>
                {clienti.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Niciun client asignat încă.
                  </Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Cod</TableCell>
                        <TableCell>Nume</TableCell>
                        <TableCell>Rol</TableCell>
                        <TableCell>Prioritate</TableCell>
                        <TableCell align="right">Acțiuni</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {clienti.map((c) => (
                        <TableRow key={c.id} hover>
                          <TableCell>{c.cod_client || '-'}</TableCell>
                          <TableCell>
                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="center"
                            >
                              <Typography>{c.nume}</Typography>
                              {c.cif && (
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={c.cif}
                                />
                              )}
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <FormControl size="small" fullWidth>
                              <Select
                                value={c.rol || 'titular'}
                                onChange={(e) =>
                                  handleUpdateRol(c.id, e.target.value)
                                }
                              >
                                <MenuItem value="titular">Titular</MenuItem>
                                <MenuItem value="backup">Backup</MenuItem>
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell width={140}>
                            <TextField
                              type="number"
                              size="small"
                              value={c.prioritate ?? 0}
                              onChange={(e) => {
                                const val = e.target.value;
                                setClienti((prev) =>
                                  prev.map((x) =>
                                    x.id === c.id
                                      ? { ...x, prioritate: val }
                                      : x
                                  )
                                );
                              }}
                              onBlur={(e) =>
                                handleUpdatePrioritate(c.id, e.target.value)
                              }
                              inputProps={{ min: 0, step: 1 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Dezalocă">
                              <IconButton
                                color="error"
                                onClick={() => handleDezalocare(c.id)}
                              >
                                <DeleteOutlineIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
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

      {/* === Dialog asignare clienți === */}
      <Dialog
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Asignează clienți</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Caută după cod, nume sau CIF"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="label-rol">Rol implicit</InputLabel>
                <Select
                  labelId="label-rol"
                  label="Rol implicit"
                  value={defaultRol}
                  onChange={(e) => setDefaultRol(e.target.value)}
                >
                  <MenuItem value="titular">Titular</MenuItem>
                  <MenuItem value="backup">Backup</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="Prioritate implicită"
                type="number"
                fullWidth
                size="small"
                value={defaultPrioritate}
                onChange={(e) => setDefaultPrioritate(e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                multiple
                disableCloseOnSelect
                options={disponibili}
                loading={loadingDisponibili}
                getOptionLabel={(opt) =>
                  `${opt.cod_client || '—'} · ${opt.nume}`
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Selectează clienți"
                    placeholder="Caută și selectează..."
                  />
                )}
                value={selectati}
                onChange={(e, val) => setSelectati(val)}
                isOptionEqualToValue={(o, v) => o.id === v.id}
              />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 0.5, display: 'block' }}
              >
                Poți selecta mai mulți. Limită totală: {MAX_CLIENTI} clienți
                activi / angajat. În prezent: {summary.clienti_activi}.
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignOpen(false)}>Anulează</Button>
          <Button
            variant="contained"
            onClick={handleAssign}
            disabled={
              !selectati.length ||
              summary.clienti_activi + selectati.length > MAX_CLIENTI
            }
          >
            Asignează
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default EditAngajat;
