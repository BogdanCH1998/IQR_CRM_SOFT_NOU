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
import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_LINK } from '../../../ApiLink.jsx';

function CreareServiciu() {
  const navigate = useNavigate();

  const [cod_servicii, setCodServicii] = useState('');
  const [nume, setNume] = useState('');
  const [descriere, setDescriere] = useState('');
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nume.trim()) {
      setSnackbar({
        open: true,
        mesaj: 'Te rog completează numele serviciului.',
        severitate: 'warning',
      });
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${API_LINK}/servicii`, {
        cod_servicii: cod_servicii.trim() || null, // numele cheii corect
        nume: nume.trim(),
        descriere: descriere.trim() || null,
      });

      const cod = res?.data?.serviciu?.cod_servicii; // citește cod_servicii

      setSnackbar({
        open: true,
        mesaj: cod
          ? `Serviciu creat cu succes (cod: ${cod}).`
          : 'Serviciu creat cu succes!',
        severitate: 'success',
      });

      setCodServicii('');
      setNume('');
      setDescriere('');

      setTimeout(() => {
        navigate('/servicii');
      }, 800);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj:
          error?.response?.data?.mesaj ||
          'Eroare la creare serviciu. Încearcă din nou.',
        severitate: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ padding: 4, mt: 5 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Adaugă serviciu
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label="Cod serviciu"
            value={cod_servicii}
            onChange={(e) => setCodServicii(e.target.value)}
            placeholder="Ex: s10 (lasă gol pentru auto)"
          />

          <TextField
            fullWidth
            margin="normal"
            label="Nume serviciu"
            value={nume}
            onChange={(e) => setNume(e.target.value)}
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label="Descriere (opțional)"
            value={descriere}
            onChange={(e) => setDescriere(e.target.value)}
            multiline
            minRows={3}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 2 }}
            disabled={loading}
          >
            {loading ? 'Se salvează…' : 'Salvează serviciul'}
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severitate}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: '100%' }}
        >
          {snackbar.mesaj}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default CreareServiciu;
