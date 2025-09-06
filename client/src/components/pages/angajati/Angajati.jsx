import React, { useState, useEffect, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  LinearProgress,
} from '@mui/material';
import { API_LINK } from '../../../ApiLink';
import { TextField } from '@mui/material';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import { useNavigate } from 'react-router-dom';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-material.css';
import * as XLSX from 'xlsx';

function Angajati() {
  const [rowData, setRowData] = useState([]);
  const gridRef = useRef();
  const navigate = useNavigate();

  // helper pt. antet frumos din cheie
  const prettify = (key) =>
    key
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^\w/, (c) => c.toUpperCase());

  // helper pt. serializare valori
  const serialize = (v) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
  };

  const handleExportExcelSelectedAllFields = () => {
    const api = gridRef.current?.api;
    const columnApi = gridRef.current?.columnApi;
    if (!api || !columnApi) return;

    // 1) rânduri selectate
    const selectedNodes = api.getSelectedNodes();
    const rows = selectedNodes.map((n) => n.data);
    if (rows.length === 0) {
      alert('Selectează cel puțin un angajat pentru export!');
      return;
    }

    // 2) map pt. antete din grid (field -> headerName)
    const gridCols = (columnApi.getAllGridColumns() || []).map((c) =>
      c.getColDef()
    );
    const headerMap = new Map(
      gridCols
        .filter((c) => c.field) // ignoră checkbox/acțiuni
        .map((c) => [c.field, c.headerName || c.field])
    );

    // 3) set cu toate cheile din rândurile selectate (include câmpuri care NU sunt în grid)
    const allKeysSet = new Set();
    rows.forEach((r) => Object.keys(r || {}).forEach((k) => allKeysSet.add(k)));
    const allKeys = Array.from(allKeysSet);

    // 4) ordonare coloane: mai întâi cele din grid (în ordinea grilei), apoi restul alfabetic
    const gridOrder = gridCols.filter((c) => c.field).map((c) => c.field);
    const extraKeys = allKeys
      .filter((k) => !gridOrder.includes(k))
      .sort((a, b) => a.localeCompare(b));
    const orderedFields = [
      ...gridOrder.filter((k) => allKeysSet.has(k)),
      ...extraKeys,
    ];

    // 5) construim array de obiecte cu antete „frumoase”
    const dataForExcel = rows.map((row) => {
      const obj = {};
      orderedFields.forEach((field) => {
        const header = headerMap.get(field) || prettify(field);
        obj[header] = serialize(row?.[field]);
      });
      return obj;
    });

    // 6) foaie Excel + auto-width
    const ws = XLSX.utils.json_to_sheet(dataForExcel);

    const colWidths = orderedFields.map((field) => {
      const header = headerMap.get(field) || prettify(field);
      const maxLen = Math.max(
        header.length,
        ...dataForExcel.map((r) => (r[header] ? String(r[header]).length : 0))
      );
      return { wch: Math.min(Math.max(maxLen + 2, 10), 60) };
    });
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Angajati selectati');
    XLSX.writeFile(wb, 'angajati_selectati_complet.xlsx');
  };

  const defaultColDef = {
    tooltipHideDelay: 1000,
    cellStyle: {
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
  };
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const isDesktop = window.innerWidth >= 1024;
  const columnDefs = [
    {
      headerName: '',
      checkboxSelection: true,
      headerCheckboxSelection: true,
      width: 50,
    },
    {
      headerName: 'Cod',
      field: 'cod_angajat',
      tooltipField: 'cod_angajat',
      width: 100,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Nume',
      field: 'nume',
      width: 120,
      tooltipField: 'nume',
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Prenume',
      field: 'prenume',
      tooltipField: 'prenume',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Email',
      field: 'email',
      tooltipField: 'email',
      width: 120,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Telefon',
      field: 'telefon',
      width: 130,
      sortable: true,
      filter: true,
    },
    {
      headerName: 'Progres profil',
      field: 'progres_profil',
      width: 220,
      cellRendererFramework: (params) => {
        // ✅ Toate câmpurile obligatorii (unic fără duplicate)
        const campuriNecesare = [
          // 📄 Documente (25)
          'carte_identitate',
          'certificat_nastere',
          'certificat_casatorie',
          'adeverinta_medicala',
          'cazier_judiciar',
          'diplome_studii',
          'cv',
          'iban',
          'cerere_angajare',
          'chestionar_candidat',
          'test_psihologic',
          'roi',
          'ccm',
          'politica_confidentialitate',
          'politica_echipamente',
          'ghid_comportament',
          'nota_informare',
          'declaratie_confidentialitate',
          'medicina_muncii',
          'protectia_muncii',
          'diploma_igiena',
          'diploma_curatenie',
          'contract_munca',
          'acte_aditionale',
          'fisa_postului',

          // 👤 Date profil (16)
          'nume',
          'prenume',
          'prescurtare_nume',
          'email',
          'telefon',
          'cont_bancar',
          'cod_angajat',
          'sex',
          'data_nasterii',
          'cnp',
          'adresa_domiciliu',
          'judet',
          'stare_civila',
          'grupa_sangvina',
          'copii_intretinere',

          // 🧠 Evaluări (10)
          'viteza',
          'respectare_sarcini',
          'punctualitate',
          'autonomie',
          'inteligenta',
          'atitudine_profesionala',
          'comunicare',
          'prezenta_fizica',
          'spirit_de_echipa',
          'loialitate',

          // 📦 Altele (7)
          'functie',
          'carte_identitate', // poate ai dubluri!
          'cv', // sau altele în plus
          'iban', // sau în plus

          // ✅ Final: 58 în total
        ];

        const total = campuriNecesare.length;

        const completate = campuriNecesare.filter((field) => {
          const val = params.data[field];
          return val !== null && val !== '' && val !== undefined;
        }).length;

        const procent = Math.round((completate / total) * 100);
        return (
          <Box sx={{ width: '100%' }}>
            <Typography
              variant="body2"
              sx={{
                textAlign: 'center',
                fontSize: '0.75rem',
                mb: 0.5,
              }}
            >
              {procent}% — {completate}/{total} completate
            </Typography>
            <LinearProgress
              variant="determinate"
              value={procent}
              sx={{
                height: 10,
                borderRadius: 5,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: procent === 100 ? '#2e7d32' : '#d32f2f',
                },
              }}
            />
          </Box>
        );
      },
    },
    {
      headerName: 'Acțiuni',
      field: 'actiuni',
      cellRendererFramework: (params) => (
        <div
          style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            height: '100%',
          }}
        >
          <button
            onClick={() => navigate(`/angajati/edit/${params.data.id}`)}
            style={{
              padding: '4px 8px',
              backgroundColor: '#FFA726',
              color: 'white',
              border: 'none',
            }}
          >
            Editează
          </button>
          <button
            style={{
              padding: '4px 8px',
              backgroundColor: '#EF5350',
              color: 'white',
              border: 'none',
            }}
            onClick={() => handleDelete(params.data.id)}
          >
            Șterge
          </button>
        </div>
      ),
      width: 250,
      pinned: isDesktop ? 'right' : null, // doar pe desktop
    },
  ];

  useEffect(() => {
    fetch(`${API_LINK}/angajati`)
      .then((res) => res.json())
      .then((data) => setRowData(data))
      .catch((err) => console.error('Eroare la fetch angajați:', err));
  }, []);

  const handleDelete = async (id) => {
    const confirm = window.confirm(
      'Ești sigur că vrei să ștergi acest angajat?'
    );
    if (!confirm) return;

    try {
      const res = await fetch(`${API_LINK}/angajati/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (res.ok) {
        setSnackbar({
          open: true,
          message: data.mesaj || 'Șters cu succes',
          severity: 'success',
        });

        // elimină angajatul local
        setRowData((prev) => prev.filter((angajat) => angajat.id !== id));
      } else {
        throw new Error(data.mesaj || 'Eroare la ștergere');
      }
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.message || 'Eroare necunoscută',
        severity: 'error',
      });
    }
  };
  return (
    <Box sx={{ mt: 5, width: '90vw' }}>
      <Paper elevation={3} sx={{ p: 2 }}>
        <Typography variant="h5" gutterBottom>
          Lista Angajaților
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
            mt: 2,
            gap: 2, // adaugă spațiu între elemente
          }}
        >
          <TextField
            label="Caută după nume"
            variant="outlined"
            size="small"
            sx={{ mb: 2 }}
            onChange={(e) => gridRef.current.api.setQuickFilter(e.target.value)}
          />
          <Button
            variant="contained"
            onClick={handleExportExcelSelectedAllFields}
            sx={{ mb: 2 }}
          >
            Exportă datele
          </Button>
        </Box>
        <div
          className="ag-theme-material"
          style={{ height: 500, width: '100%' }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={rowData}
            columnDefs={columnDefs}
            rowSelection="multiple" // 👈 activează selecția multiplă
            pagination={true}
            defaultColDef={defaultColDef}
            paginationPageSize={10}
          />
        </div>
      </Paper>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <MuiAlert
          elevation={6}
          variant="filled"
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
}

export default Angajati;
