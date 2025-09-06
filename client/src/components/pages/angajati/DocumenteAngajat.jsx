import React from 'react';
import { Container, Grid } from '@mui/material';
import HeaderDocumente from './HeaderDocumente';
import DocumentePDF from './DocumentePDF';

export default function DocumenteAngajat() {
  return (
    <Container sx={{ mt: 4, width: '100%', maxWidth: 'lg !important' }}>
      <HeaderDocumente />
      <DocumentePDF />
    </Container>
  );
}
