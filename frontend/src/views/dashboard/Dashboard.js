import React from 'react';
import { useSelector } from 'react-redux';
import ExamPage from '../student/ExamPage';
import TeacherDashboard from './TeacherDashboard';

const Dashboard = () => {
    const { userInfo } = useSelector((state) => state.auth);

    if (userInfo?.role === 'teacher') {
        return <TeacherDashboard />;
    }

    return <ExamPage />;
};

export default Dashboard;
