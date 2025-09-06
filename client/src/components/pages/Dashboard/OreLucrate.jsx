import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { API_LINK } from '../../../ApiLink';
import { UserContext } from '../../../context/UserContext';
import {
  Box,
  Typography,
  LinearProgress,
  Button,
  Paper,
  Container,
  Chip,
} from '@mui/material';

const TARGET_ORE = 165;

function ProfilOre() {
  const { utilizator } = useContext(UserContext);
  const [totalOre, setTotalOre] = useState(0);

  useEffect(() => {
    if (!utilizator?.id) return;

    const fetchTotalOre = async () => {
      try {
        const res = await axios.get(
          `${API_LINK}/pontaj/sum-luna/${utilizator.id}`
        );
        setTotalOre(res.data.totalOre || 0);
      } catch (err) {
        console.error('Eroare la fetch:', err);
      }
    };

    fetchTotalOre();
  }, [utilizator]);

  const procent = (totalOre / TARGET_ORE) * 100;

  if (!utilizator) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ textAlign: 'center' }}></Typography>
      </Container>
    );
  }

  return (
    <Container
      sx={{
        mt: 4,
        width: '100%',
        maxWidth: 'lg !important',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2.5, lg: 4 },
          borderRadius: 3,
          background: '#fff',
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          {/* Titlu & progres */}
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
              Total ore lucrate
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {totalOre}/{TARGET_ORE} ore • {procent.toFixed(0)}%
            </Typography>
          </Box>

          {/* Buton */}
          <Chip
            label={
              procent === 100
                ? 'Complet'
                : procent > 100
                ? 'Ore suplimentare'
                : 'Incomplet'
            }
            color={
              procent === 100
                ? 'success'
                : procent > 100
                ? 'warning'
                : 'primary'
            }
            sx={{
              borderRadius: 999,
              fontWeight: 'bold',
              fontSize: '0.85rem',
              px: 1.5,
              py: 0.5,
            }}
          />
        </Box>
        {/* Progress bar */}
        <LinearProgress
          variant="determinate"
          value={Math.min(procent, 100)} // bara rămâne max 100%
          sx={{
            mt: 2,
            height: 8,
            borderRadius: 5,
            backgroundColor: '#e0e0e0',
            '& .MuiLinearProgress-bar': {
              background: 'primary',
            },
          }}
        />{' '}
      </Paper>{' '}
    </Container>
  );
}

export default ProfilOre;
