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

function CreareClient() {
  const navigate = useNavigate();

  const [cod_client, setCodClient] = useState('');
  const [nume, setNume] = useState('');
  const [cif, setCif] = useState('');
  const [telefon, setTelefon] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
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
        mesaj: 'Te rog completează numele clientului.',
        severitate: 'warning',
      });
      return;
    }
    if (!cif.trim()) {
      setSnackbar({
        open: true,
        mesaj: 'Te rog completează CIF-ul clientului.',
        severitate: 'warning',
      });
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${API_LINK}/clienti`, {
        cod_client: cod_client.trim() || null,
        nume: nume.trim(),
        cif: cif.trim(),
        telefon: telefon.trim() || null,
        email: email.trim() || null,
        contact: contact.trim() || null,
      });

      const cod = res?.data?.client?.cod_client;

      setSnackbar({
        open: true,
        mesaj: cod
          ? `Client creat cu succes (cod: ${cod}).`
          : 'Client creat cu succes!',
        severitate: 'success',
      });

      // reset form
      setCodClient('');
      setNume('');
      setCif('');
      setTelefon('');
      setEmail('');
      setContact('');

      setTimeout(() => {
        navigate('/clienti');
      }, 800);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj:
          error?.response?.data?.mesaj ||
          'Eroare la creare client. Încearcă din nou.',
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
          Adaugă client
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label="Cod client"
            value={cod_client}
            onChange={(e) => setCodClient(e.target.value)}
            placeholder="Ex: CL-100012"
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label="Nume client"
            value={nume}
            onChange={(e) => setNume(e.target.value)}
            placeholder="Ex: Worker Partner"
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label="CIF"
            value={cif}
            onChange={(e) => setCif(e.target.value)}
            required
            placeholder="Ex: RO12345678"
          />

          <TextField
            fullWidth
            margin="normal"
            label="Telefon (opțional)"
            value={telefon}
            onChange={(e) => setTelefon(e.target.value)}
            placeholder="Ex: 07xx xxx xxx"
          />

          <TextField
            fullWidth
            margin="normal"
            label="Email (opțional)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemplu@firma.ro"
          />

          <TextField
            fullWidth
            margin="normal"
            label="Persoană de contact (opțional)"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Ex: Andrei Ionescu"
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 2 }}
            disabled={loading}
          >
            {loading ? 'Se salvează…' : 'Salvează clientul'}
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

export default CreareClient;
