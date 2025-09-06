import React, { useState, useContext } from 'react';
import { styled, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import CssBaseline from '@mui/material/CssBaseline';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import DrawerList from './list/DrawerList.jsx';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { UserContext } from '../../context/UserContext';
import LogoutIcon from '@mui/icons-material/Logout';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import {
  Menu,
  MenuItem,
  Button,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery,
} from '@mui/material';

const drawerWidth = 240;

const Main = styled('main', { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme }) => ({
    flexGrow: 1,
    padding: theme.spacing(3),
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: `-${drawerWidth}px`,
    variants: [
      {
        props: ({ open }) => open,
        style: {
          transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.easeOut,
            duration: theme.transitions.duration.enteringScreen,
          }),
          marginLeft: 0,
        },
      },
    ],
  })
);

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme }) => ({
  transition: theme.transitions.create(['margin', 'width'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  variants: [
    {
      props: ({ open }) => open,
      style: {
        width: `calc(100% - ${drawerWidth}px)`,
        marginLeft: `${drawerWidth}px`,
        transition: theme.transitions.create(['margin', 'width'], {
          easing: theme.transitions.easing.easeOut,
          duration: theme.transitions.duration.enteringScreen,
        }),
      },
    },
  ],
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}));

export default function Layout() {
  const { utilizator, setUtilizator } = useContext(UserContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // meniu pentru + / Adaugă
  const [anchorEl, setAnchorEl] = useState(null);
  const handleOpen = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    localStorage.removeItem('angajat');
    setUtilizator(null);
    navigate('/');
  };

  const [open, setOpen] = React.useState(false);
  const handleDrawerOpen = () => setOpen(true);
  const handleDrawerClose = () => setOpen(false);

  // înălțimi: AppBar ~64px, bara mobilă suplimentară ~48px
  const mainTopPadding = isMobile ? '112px' : '64px';

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        open={open}
        sx={{
          background: 'linear-gradient(90deg, #539f51 0%, #276ca9 100%)',
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          {/* stânga: burger + logo */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* buton meniu (deschide drawer) */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              edge="start"
              sx={{ mr: 2, ...(open && { display: 'none' }) }}
            >
              <MenuIcon />
            </IconButton>
            {/* când drawer e deschis, meniu pentru închidere (am păstrat același icon) */}
            <IconButton
              onClick={handleDrawerClose}
              sx={{ mr: 2, ...(!open && { display: 'none' }), color: '#fff' }}
            >
              <MenuIcon />
            </IconButton>

            {/* logo */}
            <Box
              component={Link}
              to="/"
              sx={{
                color: '#fff',
                textDecoration: 'none',
                '&:hover': { color: '#ffffff' },
              }}
            >
              <Typography fontWeight={900} variant="h6" noWrap component="div">
                IQR.RO
              </Typography>
            </Box>
          </Box>

          {/* mijloc: + pe DESKTOP; pe MOBILE ascuns (folosim bara suplimentară) */}
          {!isMobile && (
            <Box
              sx={{ display: 'flex', justifyContent: 'center', flexGrow: 1 }}
            >
              <IconButton
                size="large"
                color="inherit"
                onClick={handleOpen}
                sx={{ width: 50, height: 50 }}
              >
                <AddCircleOutlineIcon sx={{ fontSize: 32 }} />
              </IconButton>
            </Box>
          )}

          {/* dreapta: user / login */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              p: 2,
            }}
          >
            {utilizator ? (
              <>
                <Typography variant="subtitle1" sx={{ mr: 1 }}>
                  {utilizator.prenume} {utilizator.nume}
                </Typography>
                <IconButton color="error" onClick={handleLogout}>
                  <LogoutIcon sx={{ color: '#fff' }} />
                </IconButton>
              </>
            ) : (
              <Typography
                variant="subtitle1"
                sx={{
                  cursor: 'pointer',
                  '&:hover': { textDecoration: 'underline' },
                }}
                onClick={() => navigate('/login')}
              >
                Conectează-te!
              </Typography>
            )}
          </Box>

          {/* Meniul comun (desktop + mobile) */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            transformOrigin={{ vertical: 'top', horizontal: 'center' }}
            sx={{ mt: 1 }}
          >
            <MenuItem onClick={handleClose}>
              <ListItem disablePadding>
                <ListItemButton component={Link} to="/adauga-pontaj">
                  <ListItemText primary="Adaugă pontaj" />
                </ListItemButton>
              </ListItem>
            </MenuItem>

            {utilizator?.isAdmin === 1 && (
              <MenuItem onClick={handleClose}>
                <ListItem disablePadding>
                  <ListItemButton component={Link} to="/adauga-serviciu">
                    <ListItemText primary="Adaugă serviciu" />
                  </ListItemButton>
                </ListItem>
              </MenuItem>
            )}

            {utilizator?.isAdmin === 1 && (
              <MenuItem onClick={handleClose}>
                <ListItem disablePadding>
                  <ListItemButton component={Link} to="/adauga-client">
                    <ListItemText primary="Adaugă client" />
                  </ListItemButton>
                </ListItem>
              </MenuItem>
            )}
            {utilizator?.isAdmin === 1 && (
              <MenuItem onClick={handleClose}>
                <ListItem disablePadding>
                  <ListItemButton component={Link} to="/adauga-angajat">
                    <ListItemText primary="Adaugă angajat" />
                  </ListItemButton>
                </ListItem>
              </MenuItem>
            )}

            {utilizator?.isAdmin === 1 && (
              <MenuItem onClick={handleClose}>
                <ListItem disablePadding>
                  <ListItemButton component={Link} to="/adauga-salarizare">
                    <ListItemText primary="Adaugă salarizare" />
                  </ListItemButton>
                </ListItem>
              </MenuItem>
            )}
          </Menu>
        </Toolbar>
      </AppBar>

      {/* ✅ Bară suplimentară NUMAI pe mobile, sub AppBar, cu buton "Adaugă" care deschide același meniu */}
      {isMobile && utilizator && (
        <Box
          sx={{
            position: 'fixed',
            top: '64px', // sub AppBar-ul standard
            left: 0,
            right: 0,
            height: '48px',
            background: 'linear-gradient(90deg, #539f51 0%, #276ca9 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: (t) => t.zIndex.appBar, // peste conținut
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
          }}
        >
          <Button
            onClick={handleOpen}
            startIcon={<AddCircleOutlineIcon />}
            variant="text"
            sx={{
              color: '#fff',
              textTransform: 'none',
              fontWeight: 700,
            }}
          >
            Adaugă
          </Button>
        </Box>
      )}

      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            background: '#539f51',
            color: '#fff',
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
        variant="persistent"
        anchor="left"
        open={open}
      >
        <DrawerList />
      </Drawer>

      <Main
        sx={{
          flexGrow: 1,
          minHeight: '100vh',
          minWidth: '100vw',
          pt: mainTopPadding, // ✅ spațiu sub AppBar (+ bara suplimentară pe mobile)
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        open={open}
      >
        <DrawerHeader />
        <Outlet />
      </Main>
    </Box>
  );
}
