// src/pages/clienti/Clienti.jsx
import React, { useState, useEffect, useRef, useContext } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Paper, Typography, Button, Box, TextField } from '@mui/material';
import { API_LINK } from '../../../ApiLink';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import { useNavigate } from 'react-router-dom';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-material.css';
import * as XLSX from 'xlsx';
import { UserContext } from '../../../context/UserContext'; // ajustează calea dacă e altfel

function Clienti() {
  const [rowData, setRowData] = useState([]);
  const gridRef = useRef();
  const navigate = useNavigate();
  const { utilizator } = useContext(UserContext); // userul conectat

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
      alert('Selectează cel puțin un client pentru export!');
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

    // 3) set cu toate cheile din rândurile selectate
    const allKeysSet = new Set();
    rows.forEach((r) => Object.keys(r || {}).forEach((k) => allKeysSet.add(k)));
    const allKeys = Array.from(allKeysSet);

    // 4) ordonare coloane: cele din grid (ordinea curentă), apoi restul alfabetic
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
    XLSX.utils.book_append_sheet(wb, ws, 'Clienți selectați');
    XLSX.writeFile(wb, 'clienti_selectati_complet.xlsx');
  };

  const defaultColDef = {
    tooltipHideDelay: 1000,
    cellStyle: {
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    sortable: true,
    filter: true,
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
      headerName: 'Cod client',
      field: 'cod_client',
      tooltipField: 'cod_client',
      width: 140,
    },
    {
      headerName: 'Nume',
      field: 'nume',
      width: 220,
      tooltipField: 'nume',
    },
    {
      headerName: 'CIF',
      field: 'cif',
      width: 160,
      tooltipField: 'cif',
    },
    {
      headerName: 'Telefon',
      field: 'telefon',
      width: 150,
      tooltipField: 'telefon',
    },
    {
      headerName: 'Email',
      field: 'email',
      width: 240,
      tooltipField: 'email',
    },
    {
      headerName: 'Persoană de contact',
      field: 'contact',
      width: 220,
      tooltipField: 'contact',
      cellRendererFramework: (params) => (
        <span
          title={params.value || ''}
          style={{ display: 'inline-block', maxWidth: '100%' }}
        >
          {params.value}
        </span>
      ),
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
          {utilizator.isAdmin === 1 && (
            <>
              <button
                onClick={() => navigate(`/clienti/edit/${params.data.id}`)}
                style={{
                  padding: '4px 8px',
                  backgroundColor: '#FFA726',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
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
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
                onClick={() => handleDelete(params.data.id)}
              >
                Șterge
              </button>
            </>
          )}
        </div>
      ),
      width: 220,
      pinned: isDesktop ? 'right' : null, // doar pe desktop
    },
  ];

  useEffect(() => {
    fetch(`${API_LINK}/clienti`)
      .then((res) => res.json())
      .then((data) => setRowData(data))
      .catch((err) => console.error('Eroare la fetch clienți:', err));
  }, []);

  const handleDelete = async (id) => {
    const confirm = window.confirm(
      'Ești sigur că vrei să ștergi acest client?'
    );
    if (!confirm) return;

    try {
      const res = await fetch(`${API_LINK}/clienti/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (res.ok) {
        setSnackbar({
          open: true,
          message: data.mesaj || 'Client șters cu succes',
          severity: 'success',
        });

        // elimină clientul local
        setRowData((prev) => prev.filter((c) => c.id !== id));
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
          Lista Clienților
        </Typography>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
            mt: 2,
            gap: 2,
          }}
        >
          <TextField
            label="Caută"
            variant="outlined"
            size="small"
            sx={{ mb: 2 }}
            onChange={(e) =>
              gridRef.current?.api?.setQuickFilter(e.target.value)
            }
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
            rowSelection="multiple"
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

export default Clienti;
