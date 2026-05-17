import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import { CardActionArea, IconButton, Stack, Box, Chip, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from '../../teacher/components/DeleteIcon';
import { AccessTime, FormatListNumbered, School } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const imgUrl =
  'https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjB8fGNvbXB1dGVyJTIwc2NpZW5jZXxlbnwwfHwwfHx8MA%3D%3D&w=1000&q=80';

export default function ExamCard({ exam, isSubmitted }) {
  const { examName, duration, totalQuestions, examId, liveDate, deadDate } = exam;
  const { userInfo } = useSelector((state) => state.auth);
  const isTeacher = userInfo?.role === 'teacher';

  const navigate = useNavigate();
  const isExamActive = true;

  const handleCardClick = () => {
    if (isTeacher) {
      navigate('/result', { state: { examId: examId } });
      return;
    }
    if (isSubmitted) {
      toast.info('You have already submitted this exam.');
      return;
    }
    if (isExamActive) {
      navigate(`/exam/${examId}`);
    }
  };

  return (
    <Card 
      elevation={5} 
      sx={{ 
        opacity: isSubmitted ? 0.75 : 1, 
        position: 'relative', 
        borderRadius: 3, 
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 8,
        }
      }}
    >
      <CardActionArea onClick={handleCardClick} disabled={isSubmitted && !isTeacher} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <Box position="relative" width="100%">
          <CardMedia 
            component="img" 
            height="150" 
            image={imgUrl} 
            alt="Exam" 
            sx={{ filter: 'brightness(0.85)' }}
          />
          {/* Gradient Overlay for aesthetic */}
          <Box position="absolute" bottom={0} left={0} width="100%" height="40%" sx={{ background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.4))' }} />

          {/* Status Badges */}
          {isSubmitted ? (
            <Chip 
              label="Completed" 
              color="success" 
              size="small"
              sx={{ position: 'absolute', top: 12, right: 12, fontWeight: 'bold', boxShadow: 2 }}
            />
          ) : (
            <Chip 
              label={isTeacher ? 'Manage Exam' : 'Available'} 
              color="primary" 
              size="small"
              sx={{ position: 'absolute', top: 12, right: 12, fontWeight: 'bold', boxShadow: 2 }}
            />
          )}

          {/* Delete Icon isolated for teacher directly overlaid */}
          {isTeacher && (
             <Box sx={{ position: 'absolute', top: 12, left: 12, zIndex: 10 }}>
               <DeleteIcon examId={examId} />
             </Box>
          )}
        </Box>

        <CardContent sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <Typography variant="h5" fontWeight="800" color="text.primary" mb={1.5} sx={{ letterSpacing: '-0.5px' }}>
            {examName}
          </Typography>
          
          <Stack direction="row" alignItems="center" spacing={1} mb={2}>
            <School fontSize="small" color="primary" />
            <Typography variant="body2" color="primary.main" fontWeight="600" textTransform="uppercase" letterSpacing={1}>
              {isSubmitted ? 'Exam Finished' : 'MCQ & Coding Assessment'}
            </Typography>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={0.5}>
              <FormatListNumbered fontSize="small" sx={{ color: 'text.secondary' }} />
              <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                {totalQuestions} <Typography component="span" variant="body2" color="text.secondary">Questions</Typography>
              </Typography>
            </Box>

            <Box display="flex" alignItems="center" gap={0.5}>
              <AccessTime fontSize="small" sx={{ color: 'text.secondary' }} />
              <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                {duration} <Typography component="span" variant="body2" color="text.secondary">Mins</Typography>
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
