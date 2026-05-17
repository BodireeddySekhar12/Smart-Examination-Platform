import React from 'react';
import { styled } from '@mui/material/styles';
import { TextField } from '@mui/material';

const CustomTextField = styled((props) => <TextField {...props} />)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: '#fff',
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    '& fieldset': {
      borderColor: '#e2e8f0',
      transition: 'all 0.3s ease',
    },
    '&:hover fieldset': {
      borderColor: '#cbd5e1 !important',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#2563eb !important',
      borderWidth: '2px',
    },
    '&.Mui-focused': {
       boxShadow: '0 0 0 4px rgba(37, 99, 235, 0.1)',
    }
  },
  '& .MuiOutlinedInput-input': {
    padding: '12.5px 14px',
    fontSize: '0.95rem',
    color: '#1e293b',
    '&::placeholder': {
      color: '#94a3b8',
      opacity: 1,
    },
  },
  '& .MuiFormHelperText-root': {
    marginLeft: 0,
    marginTop: '6px',
    fontWeight: 500,
  },
}));

export default CustomTextField;
