import { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { UserContext } from '../../context/UserContext';

function AdminProtection({ children }) {
  const navigate = useNavigate();
  const [accesInterzis, setAccesInterzis] = useState(false);
  const [afiseazaSnackbar, setAfiseazaSnackbar] = useState(false);
  const { utilizator } = useContext(UserContext);

  useEffect(() => {
    if (!utilizator || !utilizator.isAdmin) {
      console.log('🔒 Acces interzis. Utilizator:', utilizator);
      setAccesInterzis(true);
      setAfiseazaSnackbar(true);
      setTimeout(() => navigate('/'), 1500);
    }
  }, [utilizator, navigate]);

  if (accesInterzis)
    return (
      <Snackbar
        open={afiseazaSnackbar}
        autoHideDuration={3000}
        onClose={() => setAfiseazaSnackbar(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="error" sx={{ width: '100%' }}>
          Acces interzis – doar adminii au acces.
        </Alert>
      </Snackbar>
    );

  return children;
}

export default AdminProtection;
