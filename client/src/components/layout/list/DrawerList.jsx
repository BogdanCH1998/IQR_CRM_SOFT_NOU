import React, { useContext } from 'react';
import {
  Box,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import { Link } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AddIcon from '@mui/icons-material/Add';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import ArticleIcon from '@mui/icons-material/Article';
import { UserContext } from '../../../context/UserContext'; // 🟡 Actualizează calea dacă e altă structură
import CleanHandsIcon from '@mui/icons-material/CleanHands';
import StoreIcon from '@mui/icons-material/Store';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
const DrawerList = () => {
  const { utilizator } = useContext(UserContext); // ✅ preluăm userul conectat

  return (
    <List>
      {/* Profilul tău */}
      <Box sx={{ px: 2, mt: 1 }}>
        <Typography variant="caption" sx={{ color: '#ccc' }}>
          Profilul tău
        </Typography>
      </Box>
      <ListItem disablePadding>
        <ListItemButton
          component={Link}
          to="/"
          sx={{
            '&:hover .MuiListItemText-primary': {
              color: '#fff',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}>
            <AccountCircleIcon sx={{ color: '#fff' }} />
          </ListItemIcon>
          <ListItemText primary="Profilul tău" />
        </ListItemButton>
      </ListItem>
      {/* ✅ Documente doar dacă utilizatorul este logat */}
      {utilizator && (
        <ListItem disablePadding>
          <ListItemButton
            component={Link}
            to={`/angajati/${utilizator.id}/documente`}
            sx={{
              '&:hover .MuiListItemText-primary': {
                color: '#fff',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 32 }}>
              <ArticleIcon sx={{ color: '#fff' }} />
            </ListItemIcon>
            <ListItemText primary="Documentele tale" />
          </ListItemButton>
        </ListItem>
      )}{' '}
      {utilizator && (
        <ListItem disablePadding>
          <ListItemButton
            component={Link}
            to={`/Pontaje-individuale`}
            sx={{
              '&:hover .MuiListItemText-primary': {
                color: '#fff',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 32 }}>
              <AccessTimeIcon sx={{ color: '#fff' }} />
            </ListItemIcon>
            <ListItemText primary="Pontajele tale" />
          </ListItemButton>
        </ListItem>
      )}
      <Divider />
      {/* Nomenclatoare section */}
      {utilizator && (
        <>
          <Box sx={{ px: 2, mt: 1 }}>
            <Typography variant="caption" sx={{ color: '#ccc' }}>
              Nomenclatoare
            </Typography>
          </Box>
          <ListItem disablePadding>
            <ListItemButton
              component={Link}
              to="/servicii"
              sx={{
                '&:hover .MuiListItemText-primary': {
                  color: '#fff',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <CleanHandsIcon sx={{ color: '#fff' }} />
              </ListItemIcon>
              <ListItemText primary="Servicii" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              component={Link}
              to="/clienti"
              sx={{
                '&:hover .MuiListItemText-primary': {
                  color: '#fff',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <StoreIcon sx={{ color: '#fff' }} />
              </ListItemIcon>
              <ListItemText primary="Clienti" />
            </ListItemButton>
          </ListItem>
        </>
      )}{' '}
      <Divider />
      {/* Admin section */}
      {utilizator?.isAdmin === 1 && (
        <>
          <Box sx={{ px: 2, mt: 1 }}>
            <Typography variant="caption" sx={{ color: '#ccc' }}>
              Admin
            </Typography>
          </Box>
          <ListItem disablePadding>
            <ListItemButton
              component={Link}
              to="/angajati"
              sx={{
                '&:hover .MuiListItemText-primary': {
                  color: '#fff',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FormatListNumberedIcon sx={{ color: '#fff' }} />
              </ListItemIcon>
              <ListItemText primary="Angajați" />
            </ListItemButton>
          </ListItem>{' '}
          <ListItem disablePadding>
            <ListItemButton
              component={Link}
              to="/salarizare"
              sx={{
                '&:hover .MuiListItemText-primary': {
                  color: '#fff',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <FormatListNumberedIcon sx={{ color: '#fff' }} />
              </ListItemIcon>
              <ListItemText primary="Salarizare" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              component={Link}
              to="/pontaje"
              sx={{
                '&:hover .MuiListItemText-primary': {
                  color: '#fff',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <AccessTimeIcon sx={{ color: '#fff' }} />
              </ListItemIcon>
              <ListItemText primary="Pontaje" />
            </ListItemButton>
          </ListItem>
        </>
      )}
    </List>
  );
};

export default DrawerList;
