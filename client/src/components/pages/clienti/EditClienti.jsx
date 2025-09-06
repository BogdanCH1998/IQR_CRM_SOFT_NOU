// ==========================
// Importuri
// ==========================
import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink.jsx';
import { useNavigate, useParams } from 'react-router-dom';

// ==========================
// Componenta EditClient
// ==========================
function EditClient() {
  const navigate = useNavigate();
  const { id } = useParams();

  // ==========================
  // State formular + UI
  // ==========================
  const [form, setForm] = useState({
    cod_client: '',
    nume: '',
    cif: '',
    telefon: '',
    email: '',
    contact: '',
  });

  const [loading, setLoading] = useState(true);

  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  // ==========================
  // Preluare date client
  // ==========================
  useEffect(() => {
    const fetchClient = async () => {
      try {
        const { data } = await axios.get(`${API_LINK}/clienti/${id}`);
        setForm({
          cod_client: data.cod_client ?? '',
          nume: data.nume ?? '',
          cif: data.cif ?? '',
          telefon: data.telefon ?? '',
          email: data.email ?? '',
          contact: data.contact ?? '',
        });
      } catch (error) {
        setSnackbar({
          open: true,
          mesaj:
            error.response?.data?.mesaj ||
            'Eroare la încărcarea datelor clientului',
          severitate: 'error',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [id]);

  // ==========================
  // Helpers
  // ==========================
  const handleCloseSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.nume?.trim()) {
      setSnackbar({
        open: true,
        mesaj: 'Câmpul "Nume" este obligatoriu.',
        severitate: 'error',
      });
    }
    if (!form.cif?.trim()) {
      setSnackbar({
        open: true,
        mesaj: 'Câmpul "CIF" este obligatoriu.',
        severitate: 'error',
      });
      return false;
    }
    if (!form.cod_client?.trim()) {
      setSnackbar({
        open: true,
        mesaj: 'Câmpul "Cod client" este obligatoriu.',
        severitate: 'error',
      });
      return false;
    }
    return true;
  };

  // ==========================
  // Submit
  // ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const { data } = await axios.put(`${API_LINK}/clienti/${id}`, {
        cod_client: form.cod_client,
        nume: form.nume,
        cif: form.cif,
        telefon: form.telefon || null,
        email: form.email || null,
        contact: form.contact || null,
      });

      setSnackbar({
        open: true,
        mesaj: data.mesaj || 'Client actualizat cu succes!',
        severitate: 'success',
      });

      setTimeout(() => navigate('/clienti'), 1200);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj:
          error.response?.data?.mesaj || 'Eroare la actualizarea clientului',
        severitate: 'error',
      });
    }
  };

  // ==========================
  // Render
  // ==========================
  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ mt: 5, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Se încarcă datele clientului...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Editează Client
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            label="Cod Client"
            name="cod_client"
            fullWidth
            margin="normal"
            value={form.cod_client}
            onChange={handleChange}
            helperText="Ex: CL-12 (obligatoriu la editare)"
          />

          <TextField
            label="Nume"
            name="nume"
            fullWidth
            margin="normal"
            value={form.nume}
            onChange={handleChange}
            required
          />

          <TextField
            label="CIF"
            name="cif"
            fullWidth
            margin="normal"
            value={form.cif}
            onChange={handleChange}
            required
          />

          <TextField
            label="Telefon"
            name="telefon"
            fullWidth
            margin="normal"
            value={form.telefon}
            onChange={handleChange}
          />

          <TextField
            label="Email"
            name="email"
            type="email"
            fullWidth
            margin="normal"
            value={form.email}
            onChange={handleChange}
          />

          <TextField
            label="Persoană de contact"
            name="contact"
            fullWidth
            margin="normal"
            value={form.contact}
            onChange={handleChange}
          />

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button type="submit" variant="contained" fullWidth>
              Salvează
            </Button>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/clienti')}
            >
              Anulează
            </Button>
          </Box>
        </form>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severitate}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.mesaj}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default EditClient;
