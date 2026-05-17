import React from 'react';
import Menuitems from './MenuItems';
import { useLocation } from 'react-router';
import { Box, List } from '@mui/material';
import NavItem from './NavItem';
import NavGroup from './NavGroup/NavGroup';
import { useSelector } from 'react-redux';

const SidebarItems = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const { pathname } = useLocation();
  const pathDirect = pathname;

  if (!userInfo) {
    return null;
  }

  return (
    <Box sx={{ px: 3 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {Menuitems.map((item) => {
          // Hide Teacher items from Students
          if (
            userInfo.role === 'student' &&
            (['Create Exam', 'Add Questions', 'Exam Logs'].includes(item.title) || item.subheader === 'Teacher')
          ) {
            return null;
          }

          // Hide Student items from Teachers
          if (
            userInfo.role === 'teacher' &&
            (['Exams'].includes(item.title) || item.subheader === 'Student')
          ) {
            return null;
          }

          // {/********SubHeader**********/}
          if (item.subheader) {
            return <NavGroup item={item} key={item.subheader} />;

            // {/********If Sub Menu**********/}
            /* eslint no-else-return: "off" */
          } else {
            return <NavItem item={item} key={item.id} pathDirect={pathDirect} />;
          }
        })}
      </List>
    </Box>
  );
};
export default SidebarItems;
