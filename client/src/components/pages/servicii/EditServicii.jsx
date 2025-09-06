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
} from '@mui/material';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink.jsx';
import { useNavigate, useParams } from 'react-router-dom';

// ==========================
// Componenta EditService
// ==========================
function EditServiciu() {
  const navigate = useNavigate();
  const { id } = useParams();

  // ==========================
  // State pentru formular și snackbar
  // ==========================
  const [form, setForm] = useState({
    cod_servicii: '',
    nume: '',
    descriere: '',
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  // ==========================
  // Preluare date serviciu
  // ==========================
  useEffect(() => {
    const fetchServiciu = async () => {
      try {
        const response = await axios.get(`${API_LINK}/servicii/${id}`);
        setForm(response.data);
      } catch (error) {
        setSnackbar({
          open: true,
          mesaj:
            error.response?.data?.mesaj ||
            'Eroare la încărcarea datelor serviciului',
          severitate: 'error',
        });
      }
    };
    fetchServiciu();
  }, [id]);

  // ==========================
  // Funcții helper
  // ==========================
  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.put(`${API_LINK}/servicii/${id}`, {
        nume: form.nume,
        cod_servicii: form.cod_servicii,
        descriere: form.descriere,
      });

      setSnackbar({
        open: true,
        mesaj: response.data.mesaj,
        severitate: 'success',
      });

      // Redirecționează după scurtă întârziere
      setTimeout(() => navigate('/servicii'), 1500);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj: error.response?.data?.mesaj || 'Eroare la actualizare',
        severitate: 'error',
      });
    }
  };

  // ==========================
  // Render UI
  // ==========================
  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Editează Serviciu
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            label="Cod Serviciu"
            name="cod_servicii"
            fullWidth
            margin="normal"
            value={form.cod_servicii}
            onChange={handleChange}
          />{' '}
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
            label="Descriere"
            name="descriere"
            fullWidth
            margin="normal"
            multiline
            rows={4}
            value={form.descriere}
            onChange={handleChange}
          />
          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button type="submit" variant="contained" color="primary" fullWidth>
              Salvează
            </Button>
            <Button
              variant="outlined"
              color="danger"
              fullWidth
              onClick={() => navigate('/servicii')}
            >
              Anulează
            </Button>
          </Box>
        </form>
      </Paper>

      {/* Snackbar notificare */}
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

export default EditServiciu;
