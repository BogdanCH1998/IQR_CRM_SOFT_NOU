// src/App.jsx
import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './components/pages/auth/Login';
import Dashboard from './components/pages/Dashboard';
import Register from './components/pages/auth/Register';
import Angajati from './components/pages/angajati/Angajati';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import EditAngajat from './components/pages/angajati/EditAngajat';
import AdminProtection from './components/protection/Admin';
import DocumenteAngajat from './components/pages/angajati/DocumenteAngajat';
import AdaugaServiciu from './components/pages/servicii/AdaugaServiciu';
import Servicii from './components/pages/servicii/servicii';
import EditServiciu from './components/pages/servicii/EditServicii';
import CreareClient from './components/pages/clienti/AdaugaClient';
import Clienti from './components/pages/clienti/Clienti';
import EditClient from './components/pages/clienti/EditClienti';
import CrearePontaj from './components/pages/pontaje/AdaugaPontaj';
import ListaPontaje from './components/pages/pontaje/pontajeGeneral';
import EditPontaj from './components/pages/pontaje/EditPontaj';
import PontajeIndividuale from './components/pages/pontaje/PontajeIndividual';
import CreareSalarizare from './components/pages/salarizare/CreateSalarizare';
import Salarizari from './components/pages/salarizare/Salarizare';
import EditareSalarizare from './components/pages/salarizare/EditSalarizare';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="login" element={<Login />} />
        <Route
          path="/adauga-angajat"
          element={
            <AdminProtection>
              <Register />
            </AdminProtection>
          }
        />
        <Route
          path="/angajati"
          element={
            <AdminProtection>
              <Angajati />{' '}
            </AdminProtection>
          }
        />{' '}
        <Route path="/angajati/:id/documente" element={<DocumenteAngajat />} />
        <Route
          path="/angajati/edit/:id"
          element={
            <AdminProtection>
              <EditAngajat />{' '}
            </AdminProtection>
          }
        />
        <Route
          path="/adauga-serviciu"
          element={
            <AdminProtection>
              <AdaugaServiciu />
            </AdminProtection>
          }
        />{' '}
        <Route path="/servicii" element={<Servicii />} />
        <Route
          path="/servicii/edit/:id"
          element={
            <AdminProtection>
              <EditServiciu />
            </AdminProtection>
          }
        />{' '}
        <Route
          path="/adauga-client"
          element={
            <AdminProtection>
              <CreareClient />
            </AdminProtection>
          }
        />{' '}
        <Route
          path="/clienti/edit/:id"
          element={
            <AdminProtection>
              <EditClient />
            </AdminProtection>
          }
        />{' '}
        <Route path="/clienti" element={<Clienti />} />
        <Route path="/adauga-pontaj" element={<CrearePontaj />} />{' '}
        <Route
          path="/pontaje"
          element={
            <AdminProtection>
              <ListaPontaje />
            </AdminProtection>
          }
        />{' '}
        <Route
          path="/salarizare"
          element={
            <AdminProtection>
              <Salarizari />
            </AdminProtection>
          }
        />{' '}
        <Route
          path="/salarizare/edit/:id"
          element={
            <AdminProtection>
              <EditareSalarizare />
            </AdminProtection>
          }
        />{' '}
        <Route
          path="/Adauga-salarizare"
          element={
            <AdminProtection>
              <CreareSalarizare />
            </AdminProtection>
          }
        />{' '}
        // în routerul tău React
        <Route path="/Pontaje-individuale" element={<PontajeIndividuale />} />
        <Route path="/pontaj/edit/:id" element={<EditPontaj />} />
      </Route>
    </Routes>
  );
}

export default App;
