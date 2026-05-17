import { useState, useEffect, useRef } from 'react';

export const useExamTimer = (examId, durationInMinutes, onTimeUp) => {
    const [timeLeft, setTimeLeft] = useState(0);
    const onTimeUpRef = useRef(onTimeUp);

    useEffect(() => {
        onTimeUpRef.current = onTimeUp;
    }, [onTimeUp]);

    useEffect(() => {
        if (!examId || durationInMinutes === undefined || durationInMinutes === null) return;

        const STORAGE_KEY = `exam_end_time_${examId}`;
        let endTime = localStorage.getItem(STORAGE_KEY);

        if (!endTime) {
            // Start new timer
            const durationInSeconds = durationInMinutes * 60;
            endTime = Date.now() + durationInSeconds * 1000;
            localStorage.setItem(STORAGE_KEY, endTime);
        } else {
            endTime = parseInt(endTime, 10);
        }

        const interval = setInterval(() => {
            const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
            setTimeLeft(remaining);

            if (remaining <= 0) {
                clearInterval(interval);
                localStorage.removeItem(STORAGE_KEY); // Cleanup
                console.log("EXAM TIMER: Timer reached 0. Guaranteeing termination trigger...");
                if (onTimeUpRef.current) {
                    // Pull execution off the interval stack to avoid any React Router context blocking
                    setTimeout(() => {
                        onTimeUpRef.current();
                    }, 500); 
                }
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [examId, durationInMinutes]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const clearTimer = () => {
        localStorage.removeItem(`exam_end_time_${examId}`);
    };

    return { timeLeft, formattedTime: formatTime(timeLeft), clearTimer };
};
