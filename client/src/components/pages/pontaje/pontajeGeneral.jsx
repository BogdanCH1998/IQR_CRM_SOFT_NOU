import React, { useState, useRef, useContext } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  Paper,
  Typography,
  Button,
  Box,
  TextField,
  Checkbox,
  FormControlLabel,
  IconButton,
  useMediaQuery,
  Popover,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import GetAppIcon from '@mui/icons-material/GetApp';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { useTheme } from '@mui/material/styles';
import { API_LINK } from '../../../ApiLink';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import { useNavigate } from 'react-router-dom';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-material.css';
import * as XLSX from 'xlsx';
import { UserContext } from '../../../context/UserContext';
import { DateRange } from 'react-date-range';
// 📅 date picker
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
} from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

function Pontaje() {
  const gridRef = useRef();
  const gridApiRef = useRef(null);
  const navigate = useNavigate();
  const { utilizator } = useContext(UserContext);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [pageSelect, setPageSelect] = useState({
    checked: false,
    indeterminate: false,
  });

  // 📅 state pentru filtrare de dată (trimisă la server)
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // 📅 state pentru popoverul cu date-range-picker
  const [anchorEl, setAnchorEl] = useState(null);
  const [range, setRange] = useState([
    { startDate: new Date(), endDate: new Date(), key: 'selection' },
  ]);

  // ✅ total ore (rânduri afișate în pagina curentă)
  const [totalOreDisplayed, setTotalOreDisplayed] = useState(0);
  const updateTotalOreDisplayed = () => {
    const api = gridApiRef.current;
    if (!api) return setTotalOreDisplayed(0);

    const count = api.getDisplayedRowCount();
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const node = api.getDisplayedRowAtIndex(i);
      const v = node?.data?.timp;
      const n = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);
      if (!isNaN(n)) sum += n;
    }
    setTotalOreDisplayed(sum);
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const fmt = (d) => d.toISOString().slice(0, 10); // YYYY-MM-DD

  const openPicker = (e) => setAnchorEl(e.currentTarget);
  const closePicker = () => setAnchorEl(null);
  const pickerOpen = Boolean(anchorEl);

  const applyRangeToServer = (r) => {
    const from = fmt(r[0].startDate);
    const to = fmt(r[0].endDate);
    setDateFrom(from);
    setDateTo(to);
    gridApiRef.current?.setDatasource(makeDataSource(searchTerm, from, to));
  };

  const resetDates = () => {
    setDateFrom('');
    setDateTo('');
    gridApiRef.current?.setDatasource(makeDataSource(searchTerm, '', ''));
  };

  const setPreset = (type) => {
    const now = new Date();
    let s = now,
      e = now;
    if (type === 'today') {
      s = now;
      e = now;
    } else if (type === 'thisWeek') {
      s = startOfWeek(now, { weekStartsOn: 1 });
      e = endOfWeek(now, { weekStartsOn: 1 });
    } else if (type === 'thisMonth') {
      s = startOfMonth(now);
      e = endOfMonth(now);
    } else if (type === 'thisYear') {
      s = startOfYear(now);
      e = endOfYear(now);
    }
    const newRange = [{ startDate: s, endDate: e, key: 'selection' }];
    setRange(newRange);
    applyRangeToServer(newRange);
  };

  // ==== EXPORT (exclude + format data) ====
  const handleExportExcelSelectedAllFields = () => {
    const api = gridRef.current?.api;
    const columnApi = gridRef.current?.columnApi;
    if (!api || !columnApi) return;

    const selectedNodes = api.getSelectedNodes();
    const rows = selectedNodes.map((n) => n.data);
    if (rows.length === 0) {
      alert('Selectează cel puțin un pontaj pentru export!');
      return;
    }

    const EXCLUDE_FIELDS = new Set([
      'id',
      'created_at',
      'created_by',
      'updated_at',
    ]);
    const gridCols = (columnApi.getAllGridColumns() || [])
      .map((c) => c.getColDef())
      .filter((c) => c.field && !EXCLUDE_FIELDS.has(c.field));
    const headerMap = new Map(
      gridCols.map((c) => [c.field, c.headerName || c.field])
    );

    const allKeysSet = new Set();
    rows.forEach((r) =>
      Object.keys(r || {}).forEach(
        (k) => !EXCLUDE_FIELDS.has(k) && allKeysSet.add(k)
      )
    );
    const gridOrder = gridCols.map((c) => c.field);
    const extraKeys = Array.from(allKeysSet)
      .filter((k) => !gridOrder.includes(k))
      .sort((a, b) => a.localeCompare(b));
    const orderedFields = [
      ...gridOrder.filter((k) => allKeysSet.has(k)),
      ...extraKeys,
    ];

    const serializeField = (field, value) => {
      if (value === null || value === undefined) return '';
      if (field === 'data') {
        const s = String(value);
        return s.includes('T') ? s.split('T')[0] : s;
      }
      if (typeof value === 'object') return JSON.stringify(value);
      return String(value);
    };

    const pretty = (s) =>
      s
        .replace(/_/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^\w/, (c) => c.toUpperCase());

    const dataForExcel = rows.map((row) => {
      const obj = {};
      orderedFields.forEach((field) => {
        const header = headerMap.get(field) || pretty(field);
        obj[header] = serializeField(field, row?.[field]);
      });
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    const colWidths = orderedFields.map((field) => {
      const header = headerMap.get(field) || pretty(field);
      const maxLen = Math.max(
        header.length,
        ...dataForExcel.map((r) => (r[header] ? String(r[header]).length : 0))
      );
      return { wch: Math.min(Math.max(maxLen + 2, 10), 60) };
    });
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pontaje selectate');
    XLSX.writeFile(wb, 'pontaje_selectate.xlsx');
  };

  // ==== Coloane (responsive) ====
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
      field: 'created_by_name',
      flex: 1,
      minWidth: 140,
      tooltipField: 'created_by_name',
    },
    {
      headerName: 'Client',
      field: 'client',
      flex: 1,
      minWidth: 120,
      tooltipField: 'client',
    },
    {
      headerName: 'Data',
      field: 'data',
      flex: 0.7,
      minWidth: 110,
      valueFormatter: (p) => (p.value ? String(p.value).split('T')[0] : ''),
    },
    !isMobile && {
      headerName: 'Distanță',
      field: 'distanta',
      flex: 0.7,
      minWidth: 110,
      valueFormatter: (p) => (p.value || p.value === 0 ? `${p.value} km` : ''),
    },
    {
      headerName: 'Timp',
      field: 'timp',
      flex: 0.6,
      minWidth: 90,
      valueFormatter: (p) => (p.value || p.value === 0 ? `${p.value} ore` : ''),
    },
    {
      headerName: 'Comentariu',
      field: 'comentariu',
      flex: 1.2,
      minWidth: isMobile ? 140 : 220,
      tooltipField: 'comentariu',
      cellRendererFramework: (p) => {
        const txt = p.value || '';
        const short = isMobile
          ? txt.length > 24
            ? txt.slice(0, 24) + '…'
            : txt
          : txt;
        return <span title={txt}>{short}</span>;
      },
    },
    {
      headerName: 'Acțiuni',
      field: 'id',
      cellRendererFramework: (p) => {
        if (!p.data || utilizator?.isAdmin !== 1) return null;
        const id = p.data.id;
        return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: 6,
              height: '100%',
              width: '100%',
            }}
          >
            <button
              onClick={() => navigate(`/pontaj/edit/${id}`)}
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
          </div>
        );
      },
      flex: isMobile ? 0.8 : 0.6,
      minWidth: isMobile ? 120 : 160,
      pinned: isDesktop ? 'right' : undefined,
      suppressMenu: true,
      cellStyle: { paddingTop: 0, paddingBottom: 0 },
    },
  ].filter(Boolean);

  // ==== Datasource (server-side) ====
  const makeDataSource = (q, dFrom, dTo) => ({
    getRows: async (params) => {
      try {
        const { startRow, endRow, sortModel } = params;
        let sortBy = 'id';
        let sortDir = 'DESC';
        if (Array.isArray(sortModel) && sortModel.length > 0) {
          sortBy = sortModel[0].colId || 'id';
          sortDir = (sortModel[0].sort || 'desc').toUpperCase();
        }

        const url = new URL(`${API_LINK}/pontaj/page`);
        url.searchParams.set('startRow', startRow);
        url.searchParams.set('endRow', endRow);
        url.searchParams.set('sortBy', sortBy);
        url.searchParams.set('sortDir', sortDir);
        if (q) url.searchParams.set('q', q);
        if (dFrom) url.searchParams.set('dateFrom', dFrom);
        if (dTo) url.searchParams.set('dateTo', dTo);

        const res = await fetch(url.toString());
        const data = await res.json();
        if (!res.ok) throw new Error(data?.mesaj || 'Eroare la încărcare');

        params.successCallback(data.rows || [], data.lastRow ?? 0);
        updatePageCheckboxState();
        // Asigură recalculul totalului după ce grila a randat
        setTimeout(updateTotalOreDisplayed, 0);

        if (isMobile && gridApiRef.current)
          gridApiRef.current.sizeColumnsToFit();
      } catch (e) {
        params.failCallback();
        setSnackbar({
          open: true,
          message: e.message || 'Eroare la încărcarea datelor',
          severity: 'error',
        });
      }
    },
  });

  // ==== Select All – pagina curentă ====
  const selectAllCurrentPage = (checked) => {
    const api = gridApiRef.current;
    if (!api) return;
    const count = api.getDisplayedRowCount();
    for (let i = 0; i < count; i++)
      api.getDisplayedRowAtIndex(i)?.setSelected(checked);
    updatePageCheckboxState();
  };

  const updatePageCheckboxState = () => {
    const api = gridApiRef.current;
    if (!api) return;
    const count = api.getDisplayedRowCount();
    if (count === 0) {
      setPageSelect({ checked: false, indeterminate: false });
      setTotalOreDisplayed(0); // fără rânduri, total 0
      return;
    }
    let selected = 0;
    for (let i = 0; i < count; i++)
      if (api.getDisplayedRowAtIndex(i)?.isSelected()) selected++;
    if (selected === 0) setPageSelect({ checked: false, indeterminate: false });
    else if (selected === count)
      setPageSelect({ checked: true, indeterminate: false });
    else setPageSelect({ checked: false, indeterminate: true });

    // ✅ recalculează totalul de ore ori de câte ori se actualizează pagina
    updateTotalOreDisplayed();
  };

  // ==== Delete + refresh ====
  const handleDelete = async (id) => {
    const confirmDel = window.confirm(
      'Ești sigur că vrei să ștergi acest pontaj?'
    );
    if (!confirmDel) return;
    try {
      const res = await fetch(`${API_LINK}/pontaj/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setSnackbar({
          open: true,
          message: data.mesaj || 'Pontaj șters cu succes',
          severity: 'success',
        });
        gridApiRef.current?.setDatasource(
          makeDataSource(searchTerm, dateFrom, dateTo)
        );
      } else {
        setSnackbar({
          open: true,
          message: data.mesaj || 'Eroare la ștergere',
          severity: 'error',
        });
      }
    } catch {
      setSnackbar({
        open: true,
        message: 'Eroare necunoscută la ștergere',
        severity: 'error',
      });
    }
  };

  // ==== Page size ====
  const applyPageSize = (size) => {
    setPageSize(size);
    const api = gridApiRef.current;
    if (api) {
      api.paginationSetPageSize(size);
      api.setDatasource(makeDataSource(searchTerm, dateFrom, dateTo));
      if (isMobile) api.sizeColumnsToFit();
      updateTotalOreDisplayed();
    }
  };

  return (
    <Box sx={{ mt: 2, width: '100%' }}>
      <Paper elevation={1} sx={{ p: isMobile ? 1.25 : 2 }}>
        <Typography variant={isMobile ? 'h6' : 'h5'} gutterBottom>
          Lista Pontajelor
        </Typography>

        {/* Toolbar */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr',
            gap: 1.25,
            mb: 1.25,
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1fr auto auto',
              gap: 1,
              alignItems: 'center',
            }}
          >
            <TextField
              placeholder="Caută..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => {
                const val = e.target.value;
                setSearchTerm(val);
                gridApiRef.current?.setDatasource(
                  makeDataSource(val, dateFrom, dateTo)
                );
              }}
              InputProps={{
                startAdornment: (
                  <SearchIcon fontSize="small" sx={{ mr: 0.5, opacity: 0.6 }} />
                ),
              }}
            />

            {/* Buton care deschide DateRangePicker cu preseturi */}
            <Button
              variant="outlined"
              startIcon={<CalendarMonthIcon />}
              onClick={openPicker}
              sx={{ justifySelf: isMobile ? 'stretch' : 'start' }}
            >
              Perioadă
            </Button>

            <Box
              sx={{
                display: 'flex',
                gap: 1,
                justifyContent: 'flex-end',
                alignItems: 'center',
                flexWrap: 'wrap',
              }}
            >
              <FormControlLabel
                sx={{ m: 0 }}
                control={
                  <Checkbox
                    checked={pageSelect.checked}
                    indeterminate={pageSelect.indeterminate}
                    onChange={(e) => selectAllCurrentPage(e.target.checked)}
                  />
                }
                label={
                  isMobile ? 'Selectează pagina' : 'Selectează pagina curentă'
                }
              />

              <TextField
                select
                label="Rânduri/pagină"
                size="small"
                value={pageSize}
                onChange={(e) => applyPageSize(Number(e.target.value))}
                SelectProps={{ native: true }}
                sx={{ width: isMobile ? 140 : 160 }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </TextField>

              {isMobile ? (
                <IconButton
                  onClick={handleExportExcelSelectedAllFields}
                  color="primary"
                >
                  <GetAppIcon />
                </IconButton>
              ) : (
                <Button
                  variant="contained"
                  startIcon={<GetAppIcon />}
                  onClick={handleExportExcelSelectedAllFields}
                >
                  Exportă
                </Button>
              )}
            </Box>
          </Box>
        </Box>

        {/* Popover cu DateRangePicker + preseturi în interior */}
        <Popover
          open={pickerOpen}
          anchorEl={anchorEl}
          onClose={closePicker}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              p: 1,
            }}
          >
            <DateRange
              ranges={range}
              onChange={(item) => setRange([item.selection])}
              months={1}
              direction="horizontal"
              showDateDisplay
              weekStartsOn={1}
              rangeColors={['#1976d2']}
              staticRanges={[]}
              inputRanges={[]}
            />
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                p: 1,
                minWidth: 180,
              }}
            >
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPreset('today')}
              >
                AZI
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPreset('thisWeek')}
              >
                SĂPTĂMÂNA ACEASTA
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPreset('thisMonth')}
              >
                LUNA CURENTĂ
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPreset('thisYear')}
              >
                ANUL CURENT
              </Button>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Button size="small" onClick={resetDates}>
                  Reset
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => {
                    applyRangeToServer(range);
                    closePicker();
                  }}
                >
                  Aplică
                </Button>
              </Box>
            </Box>
          </Box>
        </Popover>

        <div
          className="ag-theme-material"
          style={{ height: isMobile ? 420 : 520, width: '100%' }}
        >
          <AgGridReact
            ref={gridRef}
            columnDefs={columnDefs}
            rowSelection="multiple"
            rowHeight={isMobile ? 40 : 48}
            headerHeight={isMobile ? 34 : 42}
            suppressCellFocus
            rowModelType="infinite"
            pagination
            cacheBlockSize={pageSize}
            paginationPageSize={pageSize}
            maxBlocksInCache={isMobile ? 1 : 2}
            onGridReady={(params) => {
              gridApiRef.current = params.api;
              params.api.setDatasource(
                makeDataSource(searchTerm, dateFrom, dateTo)
              );
              params.api.paginationSetPageSize(pageSize);
              if (isMobile) params.api.sizeColumnsToFit();
              updatePageCheckboxState();
              // calculează totalul inițial
              setTimeout(updateTotalOreDisplayed, 0);
            }}
            onGridSizeChanged={() => {
              if (isMobile && gridApiRef.current)
                gridApiRef.current.sizeColumnsToFit();
            }}
            onFirstDataRendered={() => {
              if (isMobile && gridApiRef.current)
                gridApiRef.current.sizeColumnsToFit();
              updateTotalOreDisplayed();
            }}
            onSortChanged={() => {
              gridApiRef.current?.refreshInfiniteCache();
              updatePageCheckboxState();
              if (isMobile && gridApiRef.current)
                gridApiRef.current.sizeColumnsToFit();
              updateTotalOreDisplayed();
            }}
            onSelectionChanged={updatePageCheckboxState}
            onPaginationChanged={() => {
              updatePageCheckboxState();
              updateTotalOreDisplayed();
            }}
            onCellClicked={(e) => {
              const el = e.event?.target?.closest
                ? e.event.target.closest('button[data-action]')
                : null;
              if (!el) return;
              const action = el.dataset.action;
              const id = Number(el.dataset.id);
              if (!id) return;
              if (action === 'edit') navigate(`/pontaj/edit/${id}`);
              if (action === 'del') handleDelete(id);
            }}
            defaultColDef={{
              sortable: true,
              filter: false, // filtrarea e server-side (search + date range)
              resizable: !isMobile,
              tooltipHideDelay: 800,
              cellStyle: {
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              },
            }}
          />
        </div>

        {/* ✅ Textul "lângă" paginare: sub grilă, aliniat la dreapta */}
        <Box
          sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.75, pr: 1 }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Total ore lucrate (pagina curentă): {totalOreDisplayed}
          </Typography>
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

export default Pontaje;
