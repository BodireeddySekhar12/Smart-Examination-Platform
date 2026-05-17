import PropTypes from 'prop-types';
// mui imports
import { ListSubheader, styled } from '@mui/material';

const NavGroup = ({ item }) => {
  const ListSubheaderStyle = styled((props) => <ListSubheader disableSticky {...props} />)(
    ({ theme }) => ({
      ...theme.typography.overline,
      fontWeight: '800',
      letterSpacing: '1px',
      marginTop: theme.spacing(3),
      marginBottom: theme.spacing(1),
      color: theme.palette.text.secondary,
      lineHeight: '26px',
      padding: '3px 16px',
      textTransform: 'uppercase'
    }),
  );
  return (
    <ListSubheaderStyle>{item.subheader}</ListSubheaderStyle>
  );
};

NavGroup.propTypes = {
  item: PropTypes.object,
};

export default NavGroup;
