import React, { useRef, useState, useContext } from 'react';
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
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';
import { API_LINK } from '../../../ApiLink';
import { UserContext } from '../../../context/UserContext';
import { DateRange } from 'react-date-range';
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
} from 'date-fns';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-material.css';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

function PontajeleMele() {
  const gridRef = useRef();
  const gridApiRef = useRef(null);
  const navigate = useNavigate();
  const { utilizator } = useContext(UserContext);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const [searchTerm, setSearchTerm] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [pageSelect, setPageSelect] = useState({
    checked: false,
    indeterminate: false,
  });

  // date filter state
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [range, setRange] = useState([
    { startDate: new Date(), endDate: new Date(), key: 'selection' },
  ]);

  const fmt = (d) => d.toISOString().slice(0, 10);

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

  // Excel export doar pentru rândurile selectate
  const handleExportExcelSelectedAllFields = () => {
    const api = gridRef.current?.api;
    const columnApi = gridRef.current?.columnApi;
    if (!api || !columnApi) return;
    const selectedNodes = api.getSelectedNodes();
    const rows = selectedNodes.map((n) => n.data);
    if (rows.length === 0) return alert('Selectează cel puțin un pontaj!');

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
      .sort();
    const orderedFields = [
      ...gridOrder.filter((k) => allKeysSet.has(k)),
      ...extraKeys,
    ];

    const serializeField = (field, value) => {
      if (value == null) return '';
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
      const o = {};
      orderedFields.forEach((f) => {
        const header = headerMap.get(f) || pretty(f);
        o[header] = serializeField(f, row?.[f]);
      });
      return o;
    });

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    ws['!cols'] = orderedFields.map((f) => {
      const header = headerMap.get(f) || pretty(f);
      const maxLen = Math.max(
        header.length,
        ...dataForExcel.map((r) => (r[header] ? String(r[header]).length : 0))
      );
      return { wch: Math.min(Math.max(maxLen + 2, 10), 60) };
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pontajele mele');
    XLSX.writeFile(wb, 'pontaje_mele.xlsx');
  };

  // Coloane (fără coloana Angajat)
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
    {
      headerName: 'Timp',
      field: 'timp',
      flex: 0.6,
      minWidth: 90,
      valueFormatter: (p) => (p.value || p.value === 0 ? `${p.value} ore` : ''),
    },
    !isMobile && {
      headerName: 'Distanță',
      field: 'distanta',
      flex: 0.7,
      minWidth: 110,
      valueFormatter: (p) => (p.value || p.value === 0 ? `${p.value} km` : ''),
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
        if (!p.data) return null;
        const id = p.data.id;
        return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              height: '100%',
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

  // Datasource (server-side) — endpoint "my/page"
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

        const url = new URL(`${API_LINK}/pontaj/my/page`);
        url.searchParams.set('startRow', startRow);
        url.searchParams.set('endRow', endRow);
        url.searchParams.set('sortBy', sortBy);
        url.searchParams.set('sortDir', sortDir);

        // dacă NU ai middleware de auth în backend, trimitem userId din context
        if (utilizator?.id) {
          url.searchParams.set('userId', utilizator.id);
        }
        if (q) url.searchParams.set('q', q);
        if (dFrom) url.searchParams.set('dateFrom', dFrom);
        if (dTo) url.searchParams.set('dateTo', dTo);

        const res = await fetch(url.toString());
        const data = await res.json();
        if (!res.ok) throw new Error(data?.mesaj || 'Eroare la încărcare');

        params.successCallback(data.rows || [], data.lastRow ?? 0);
        updatePageCheckboxState();
        if (isMobile && gridApiRef.current)
          gridApiRef.current.sizeColumnsToFit();
      } catch (e) {
        params.failCallback();
        alert(e.message || 'Eroare la încărcarea datelor');
      }
    },
  });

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
    if (count === 0)
      return setPageSelect({ checked: false, indeterminate: false });
    let selected = 0;
    for (let i = 0; i < count; i++)
      if (api.getDisplayedRowAtIndex(i)?.isSelected()) selected++;
    if (selected === 0) setPageSelect({ checked: false, indeterminate: false });
    else if (selected === count)
      setPageSelect({ checked: true, indeterminate: false });
    else setPageSelect({ checked: false, indeterminate: true });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Ești sigur că vrei să ștergi acest pontaj?')) return;
    try {
      const res = await fetch(`${API_LINK}/pontaj/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        gridApiRef.current?.setDatasource(
          makeDataSource(searchTerm, dateFrom, dateTo)
        );
      } else {
        alert(data.mesaj || 'Eroare la ștergere');
      }
    } catch {
      alert('Eroare necunoscută la ștergere');
    }
  };

  const applyPageSize = (size) => {
    setPageSize(size);
    const api = gridApiRef.current;
    if (api) {
      api.paginationSetPageSize(size);
      api.setDatasource(makeDataSource(searchTerm, dateFrom, dateTo));
      if (isMobile) api.sizeColumnsToFit();
    }
  };

  if (!utilizator?.id) return null; // nu arătăm nimic dacă nu e logat

  return (
    <Box sx={{ mt: 2, width: '100%' }}>
      <Paper elevation={1} sx={{ p: isMobile ? 1.25 : 2 }}>
        <Typography variant={isMobile ? 'h6' : 'h5'} gutterBottom>
          Pontajele mele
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

        {/* Popover DateRange + preseturi */}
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
              rangeColors={['#539f51']} // gradient îl poți aplica din CSS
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
            }}
            onSortChanged={() => {
              gridApiRef.current?.refreshInfiniteCache();
              updatePageCheckboxState();
              if (isMobile && gridApiRef.current)
                gridApiRef.current.sizeColumnsToFit();
            }}
            onSelectionChanged={updatePageCheckboxState}
            onPaginationChanged={updatePageCheckboxState}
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
          />
        </div>
      </Paper>
    </Box>
  );
}

export default PontajeleMele;
