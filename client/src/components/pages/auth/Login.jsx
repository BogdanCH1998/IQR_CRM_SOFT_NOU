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
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../../context/UserContext';
import { API_LINK } from '../../../ApiLink.jsx';

function Login() {
  const navigate = useNavigate();
  const { setUtilizator } = useContext(UserContext);
  const [email, setEmail] = useState('');
  const [parola, setParola] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    mesaj: '',
    severitate: 'success',
  });

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(`${API_LINK}/auth/login`, { email, parola });

      const utilizator = res.data.utilizator;

      // ✅ Salvează în localStorage și Context
      localStorage.removeItem('utilizator');
      localStorage.setItem('utilizator', JSON.stringify(utilizator));
      setUtilizator(utilizator);
      setSnackbar({
        open: true,
        mesaj: 'Autentificare reușită!',
        severitate: 'success',
      });

      setTimeout(() => {
        navigate('/'); // sau /admin
      }, 1000);
    } catch (error) {
      setSnackbar({
        open: true,
        mesaj:
          error?.response?.data?.mesaj ||
          'Eroare la autentificare. Încearcă din nou.',
        severitate: 'error',
      });
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ padding: 4, mt: 5 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Autentificare
        </Typography>
        <Box component="form" onSubmit={handleLogin}>
          <TextField
            fullWidth
            margin="normal"
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            label="Parolă"
            type="password"
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            required
          />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
            Conectează-te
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

export default Login;
