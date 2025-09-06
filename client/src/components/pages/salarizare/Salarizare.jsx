// src/pages/salarizare/Salarizari.jsx
import React, { useEffect, useMemo, useRef, useState, useContext } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  Paper,
  Typography,
  Button,
  Box,
  TextField,
  IconButton,
  useMediaQuery,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import GetAppIcon from '@mui/icons-material/GetApp';
import { useTheme } from '@mui/material/styles';
import { API_LINK } from '../../../ApiLink';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import { useNavigate } from 'react-router-dom';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-material.css';
import * as XLSX from 'xlsx';
import { UserContext } from '../../../context/UserContext';

const RO_MONTHS = [
  'ianuarie',
  'februarie',
  'martie',
  'aprilie',
  'mai',
  'iunie',
  'iulie',
  'august',
  'septembrie',
  'octombrie',
  'noiembrie',
  'decembrie',
];

// returnează "Luna Anul" din prima dataN existentă (data1..data20) sau din created_at
function firstMonthYearFromRow(row) {
  for (let n = 1; n <= 20; n++) {
    const v = row?.[`data${n}`];
    if (v) {
      const s = String(v);
      const iso = s.includes('T') ? s.split('T')[0] : s; // YYYY-MM-DD
      const parts = iso.split('-');
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (!isNaN(y) && m >= 1 && m <= 12) {
        const label = `${RO_MONTHS[m - 1]} ${y}`;
        return label.charAt(0).toUpperCase() + label.slice(1);
      }
    }
  }
  if (row?.created_at) {
    const s = String(row.created_at);
    const iso = s.includes('T') ? s.split('T')[0] : s;
    const parts = iso.split('-');
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (!isNaN(y) && m >= 1 && m <= 12) {
      const label = `${RO_MONTHS[m - 1]} ${y}`;
      return label.charAt(0).toUpperCase() + label.slice(1);
    }
  }
  return '';
}

function Salarizari() {
  const gridRef = useRef();
  const navigate = useNavigate();
  const { utilizator } = useContext(UserContext);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [pageSize, setPageSize] = useState(25);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_LINK}/salarizare`);
      const data = await res.json();
      if (!res.ok)
        throw new Error(data?.mesaj || 'Eroare la încărcarea datelor');

      // adaugă câmpul derivat data_luna_an din prima dataN sau created_at
      const mapped = (data || []).map((r) => ({
        ...r,
        data_luna_an: firstMonthYearFromRow(r),
      }));

      setRows(mapped);
    } catch (e) {
      setSnackbar({ open: true, message: e.message, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ---- ștergere
  const handleDelete = async (id) => {
    const ok = window.confirm(
      'Ești sigur că vrei să ștergi această înregistrare de salarizare?'
    );
    if (!ok) return;
    try {
      const res = await fetch(`${API_LINK}/salarizare/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.mesaj || 'Eroare la ștergere');
      setSnackbar({
        open: true,
        message: data?.mesaj || 'Șters cu succes',
        severity: 'success',
      });
      fetchData();
    } catch (e) {
      setSnackbar({ open: true, message: e.message, severity: 'error' });
    }
  };

  // ---- export selectate
  const handleExportExcelSelected = () => {
    const api = gridRef.current?.api;
    const columnApi = gridRef.current?.columnApi;
    if (!api || !columnApi) return;

    const selectedRows = api.getSelectedRows();
    if (selectedRows.length === 0) {
      alert('Selectează cel puțin o înregistrare pentru export!');
      return;
    }

    // Exportăm doar coloanele vizibile/relevante
    const gridCols = (columnApi.getAllGridColumns() || []).map((c) =>
      c.getColDef()
    );
    const allowed = new Set(['angajat', 'data_luna_an']); // doar acestea
    const cols = gridCols.filter((c) => allowed.has(c.field));

    const headerMap = new Map(
      cols.map((c) => [c.field, c.headerName || c.field])
    );
    const dataForExcel = selectedRows.map((row) => {
      const obj = {};
      cols.forEach((c) => {
        const header = headerMap.get(c.field);
        obj[header] = row?.[c.field] ?? '';
      });
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    ws['!cols'] = cols.map((c) => ({
      wch: Math.max(12, (c.headerName || c.field).length + 4),
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Salarizari');
    XLSX.writeFile(wb, 'salarizari_selectate.xlsx');
  };

  // ---- filtrare simplă client-side după angajat sau lună-an (text)
  const filteredRows = useMemo(() => {
    const q = (searchTerm || '').toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const a = String(r?.angajat || '').toLowerCase();
      const d = String(r?.data_luna_an || '').toLowerCase();
      return a.includes(q) || d.includes(q);
    });
  }, [rows, searchTerm]);

  // ---- coloane
  const columnDefs = [
    {
      headerName: '',
      checkboxSelection: true,
      headerCheckboxSelection: true,
      headerCheckboxSelectionFilteredOnly: true,
      maxWidth: isMobile ? 48 : 60,
      suppressMenu: true,
      pinned: isDesktop ? undefined : 'left',
    },
    {
      headerName: 'Angajat',
      field: 'angajat', // vine din backend: CONCAT(a.nume, ' ', a.prenume) AS angajat
      flex: 1,
      minWidth: 160,
      tooltipField: 'angajat',
    },
    {
      headerName: 'Data',
      field: 'data_luna_an', // derivat din prima dataN sau created_at
      flex: 0.8,
      minWidth: 150,
      tooltipField: 'data_luna_an',
    },
    {
      headerName: 'Acțiuni',
      field: 'id',
      cellRendererFramework: (p) => {
        if (!p?.data) return null;
        const id = p.data.id;
        const canEdit = utilizator?.isAdmin === 1 || true; // dacă vrei doar admin, lasă strict ===1
        return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              height: '100%',
              width: '100%',
            }}
          >
            {canEdit && (
              <button
                onClick={() => navigate(`/salarizare/edit/${id}`)}
                style={{
                  padding: '4px 8px',
                  background: '#FFA726',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                Modifică
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => handleDelete(id)}
                style={{
                  padding: '4px 8px',
                  background: '#EF5350',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                Șterge
              </button>
            )}
          </div>
        );
      },
      flex: isMobile ? 0.8 : 0.6,
      minWidth: isMobile ? 120 : 160,
      pinned: isDesktop ? 'right' : undefined,
      suppressMenu: true,
      cellStyle: { paddingTop: 0, paddingBottom: 0 },
      sortable: false,
    },
  ];

  return (
    <Box sx={{ mt: 2, width: '100%' }}>
      <Paper elevation={1} sx={{ p: isMobile ? 1.25 : 2 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr auto',
            gap: 1.25,
            mb: 1.25,
            alignItems: 'center',
          }}
        >
          <Typography variant={isMobile ? 'h6' : 'h5'}>
            Lista Salarizărilor
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 1,
              justifyContent: 'flex-end',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <TextField
              placeholder="Caută după angajat sau lună/an..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchIcon fontSize="small" sx={{ mr: 0.5, opacity: 0.6 }} />
                ),
              }}
              sx={{ minWidth: isMobile ? '100%' : 320 }}
            />

            {isMobile ? (
              <IconButton onClick={handleExportExcelSelected} color="primary">
                <GetAppIcon />
              </IconButton>
            ) : (
              <Button
                variant="contained"
                startIcon={<GetAppIcon />}
                onClick={handleExportExcelSelected}
              >
                Exportă selectate
              </Button>
            )}
          </Box>
        </Box>

        <div
          className="ag-theme-material"
          style={{ height: isMobile ? 440 : 560, width: '100%' }}
        >
          <AgGridReact
            ref={gridRef}
            columnDefs={columnDefs}
            rowData={filteredRows}
            rowSelection="multiple"
            rowHeight={isMobile ? 40 : 48}
            headerHeight={isMobile ? 34 : 42}
            suppressCellFocus
            pagination
            paginationPageSize={pageSize}
            onGridReady={(params) => {
              if (isMobile) params.api.sizeColumnsToFit();
            }}
            onGridSizeChanged={(params) => {
              if (isMobile) params.api.sizeColumnsToFit();
            }}
            defaultColDef={{
              sortable: true,
              filter: false,
              resizable: !isMobile,
              tooltipHideDelay: 800,
              cellStyle: {
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              },
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Se încarcă…</span>'
            }
            loadingOverlayComponentParams={{}}
            loadingOverlayComponent={null}
          />
        </div>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mt: 0.75,
            pr: 1,
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Typography variant="body2" sx={{ opacity: 0.75 }}>
            {loading
              ? 'Se încarcă…'
              : `Total înregistrări: ${filteredRows.length}`}
          </Typography>

          <TextField
            select
            label="Rânduri/pagină"
            size="small"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            SelectProps={{ native: true }}
            sx={{ width: isMobile ? 140 : 160 }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </TextField>
        </Box>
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

export default Salarizari;
