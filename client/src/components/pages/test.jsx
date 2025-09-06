<Grid container spacing={2}>
  <Grid size={{ xs: 12, lg: 4 }}>
    {angajat.imagine_profil && (
      <Box
        display="flex"
        justifyContent="center"
        mb={2}
        sx={{
          width: '100%',
          maxWidth: { xs: 350, lg: 350 },
          maxheight: 200,
        }}
      >
        <img
          src={angajat.imagine_profil}
          alt="Poza profil"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Box>
    )}
  </Grid>{' '}
  <Grid size={{ xs: 12, lg: 8 }}>
    <Grid size={{xs:12, lg:6}} {evaluariCol1.map(renderSlider)}></Grid>
    </Grid>
</Grid>

