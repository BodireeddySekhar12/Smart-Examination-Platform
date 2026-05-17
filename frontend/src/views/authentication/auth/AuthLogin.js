import React from 'react';
import {
  Box,
  Typography,
  FormGroup,
  FormControlLabel,
  Button,
  Stack,
  Checkbox,
} from '@mui/material';
import { Link } from 'react-router-dom';

import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';

const AuthLogin = ({ formik, title, subtitle, subtext }) => {
  const { values, errors, touched, handleBlur, handleChange, handleSubmit } = formik;
  return (
    <>
      {title ? (
        <Typography fontWeight="700" variant="h2" mb={1}>
          {title}
        </Typography>
      ) : null}

      {subtext}

      <Stack spacing={3}>
        <Box>
          <Typography
            variant="body1"
            fontWeight={600}
            component="label"
            htmlFor="username"
            sx={{ mb: 1, display: 'block', color: '#334155' }}
          >
            Email Address
          </Typography>
          <CustomTextField
            id="username"
            name="email"
            variant="outlined"
            placeholder="example@domain.com"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.email && errors.email ? true : false}
            helperText={touched.email && errors.email ? errors.email : null}
            required
            fullWidth
          />
        </Box>
        <Box>
          <Typography
            variant="body1"
            fontWeight={600}
            component="label"
            htmlFor="password"
            sx={{ mb: 1, display: 'block', color: '#334155' }}
          >
            Password
          </Typography>
          <CustomTextField
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            variant="outlined"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.password && errors.password ? true : false}
            helperText={touched.password && errors.password ? errors.password : null}
            required
            fullWidth
          />
        </Box>
        <Stack justifyContent="space-between" direction="row" alignItems="center">
          <FormGroup>
            <FormControlLabel 
              control={<Checkbox defaultChecked sx={{ '&.Mui-checked': { color: '#2563eb' } }}/>} 
              label={<Typography variant="body2" fontWeight="500">Remember me</Typography>} 
            />
          </FormGroup>
          <Typography
            fontWeight="600"
            variant="body2"
            component={Link}
            to="/auth/forgot-password"
            sx={{
              textDecoration: 'none',
              color: '#2563eb',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            Forgot Password?
          </Typography>
        </Stack>
      </Stack>
      <Box mt={3}>
        <Button
          variant="contained"
          size="large"
          fullWidth
          type="submit"
          onClick={handleSubmit}
          sx={{
            py: 1.5,
            fontSize: '1rem',
            fontWeight: 700,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
            transition: 'all 0.3s ease',
            textTransform: 'none',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 20px rgba(37, 99, 235, 0.4)',
              background: 'linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)',
            },
            '&:active': {
              transform: 'translateY(0)',
            }
          }}
        >
          Sign In
        </Button>
      </Box>
      {subtitle}
    </>
  );
};

export default AuthLogin;
