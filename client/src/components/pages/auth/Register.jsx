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
  FormControlLabel,
  Checkbox,
  Snackbar,
  Alert,
} from '@mui/material';
import { useState } from 'react';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink.jsx';
import { useNavigate } from 'react-router-dom';

// ==========================
// Componenta Register
// ==========================
function Register() {
  const navigate = useNavigate();

  // ==========================
  // State pentru formular și snackbar
  // ==========================
  const [form, setForm] = useState({
    nume: '',
    prenume: '',
    prescurtare_nume: '',
    email: '',
    parola: '',
    telefon: '',
    cont_bancar: '',
    isAdmin: false,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  // ==========================
  // Funcții helper
  // ==========================
  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(`${API_LINK}/angajati`, form);

      setSnackbar({
        open: true,
        mesaj: response.data.mesaj,
        severitate: 'success',
      });

      // Reset formular
      setForm({
        nume: '',
        prenume: '',
        prescurtare_nume: '',
        email: '',
        parola: '',
        telefon: '',
        cont_bancar: '',
        isAdmin: false,
      });

      // Redirecționează după scurtă întârziere
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj: error.response?.data?.mesaj || 'Eroare la trimitere',
        severitate: 'error',
      });
    }
  };

  // ==========================
  // Render UI
  // ==========================
  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      {/* Formular de înregistrare */}
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Adaugă Angajat
        </Typography>

        <form onSubmit={handleSubmit}>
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
            label="Prenume"
            name="prenume"
            fullWidth
            margin="normal"
            value={form.prenume}
            onChange={handleChange}
            required
          />
          <TextField
            label="Prescurtare Nume"
            name="prescurtare_nume"
            fullWidth
            margin="normal"
            value={form.prescurtare_nume}
            onChange={handleChange}
            required
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            fullWidth
            margin="normal"
            value={form.email}
            onChange={handleChange}
            required
          />
          <TextField
            label="Parolă"
            name="parola"
            type="password"
            fullWidth
            margin="normal"
            value={form.parola}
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
            label="Cont bancar"
            name="cont_bancar"
            fullWidth
            margin="normal"
            value={form.cont_bancar}
            onChange={handleChange}
          />

          <FormControlLabel
            control={
              <Checkbox
                name="isAdmin"
                checked={form.isAdmin}
                onChange={handleChange}
              />
            }
            label="Este administrator"
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            Adaugă
          </Button>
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

export default Register;
