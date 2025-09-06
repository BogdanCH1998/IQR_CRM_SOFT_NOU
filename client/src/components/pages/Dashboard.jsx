import React from 'react';
import HeaderCard from './Dashboard/HeaderCard';
import InformatiiPersonaleCard from './Dashboard/InformatiiPersonaleCard';
import { Container, Grid } from '@mui/material';
import EvaluariCard from './Dashboard/EvaluariCard';
import ProfilOre from './Dashboard/OreLucrate';
import ProfilSalarizareUltima from './salarizare/fluturasDashboard';

export default function Dashboard() {
  return (
    <Container>
      <HeaderCard />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <ProfilOre />
          <InformatiiPersonaleCard />
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <EvaluariCard />{' '}
        </Grid>
        <Grid size={{ xs: 12, lg: 12 }}>
          <ProfilSalarizareUltima />
        </Grid>
      </Grid>
    </Container>
  );
}
