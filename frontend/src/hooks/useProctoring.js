import { useEffect, useRef } from 'react';
import { useCheatingLog } from 'src/context/CheatingLogContext';
import { toast } from 'react-toastify';
import swal from 'sweetalert';
import { socket } from '../socket';

export const useProctoring = (disableProctoring = false, examId, studentName) => {
    const { cheatingLog, updateCheatingLog } = useCheatingLog();
    const typingTimestamps = useRef([]);
    const cheatingLogRef = useRef(cheatingLog);

    // Keep ref synced with latest state
    useEffect(() => {
        cheatingLogRef.current = cheatingLog;
    }, [cheatingLog]);

    const emitViolation = (violationType) => {
        if (examId && studentName) {
            socket.emit('violation', {
                examId,
                studentName,
                violationType,
                timestamp: Date.now(),
            });
        }
    };

    const handleViolation = (type, detail) => {
        const currentCount = Number(cheatingLogRef.current[`${type}Count`]) || 0;
        updateCheatingLog({
            [`${type}Count`]: currentCount + 1,
            lastViolationType: type,
            lastViolationDetail: detail
        });
        emitViolation(detail);
    };

    useEffect(() => {
        if (disableProctoring) return;
        // 1. Screen Activity Monitoring (Tab Switch / Window Blur)
        const handleVisibilityChange = () => {
            if (document.hidden) {
                handleViolation("screenActivity", "Tab switching is prohibited");
            }
        };

        const handleWindowBlur = () => {
            // Delay warning to avoid immediate triggers on minor focus loss
            setTimeout(() => {
                if (document.visibilityState === 'visible' && !document.hasFocus()) {
                    handleViolation("screenActivity", "Window Focus Lost");
                }
            }, 1000);
        };

        // 2. Keystroke Behavior Monitoring (Copy/Paste/Right Click)
        const handleCopyPaste = (e) => {
            e.preventDefault();
            handleViolation("keystrokeWarning", "Copy/Paste is disabled during the exam!");
        };

        const handleContextMenu = (e) => {
            e.preventDefault();
            const currentCount = cheatingLogRef.current.keystrokeWarningCount || 0;
            updateCheatingLog({
                keystrokeWarningCount: currentCount + 1,
            });
            // Optional: emit violation for context menu?
            // emitViolation("Right Click Attempt"); 
        };

        // 3. Automated Bot-like Typing Detection
        const handleKeyDown = (e) => {
            // ... existing logic ...
            const now = Date.now();
            const timestamps = typingTimestamps.current;
            timestamps.push(now);

            // Keep only last 10 keystrokes
            if (timestamps.length > 10) {
                timestamps.shift();
            }

            // Check if we have enough data (e.g., 5 keystrokes)
            if (timestamps.length >= 5) {
                const intervals = [];
                for (let i = 1; i < timestamps.length; i++) {
                    intervals.push(timestamps[i] - timestamps[i - 1]);
                }

                // Calculate average interval
                const averageInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;

                // Threshold: If average interval is less than 50ms (superhuman speed, likely macro/script)
                if (averageInterval < 50) {
                    typingTimestamps.current = []; // Clear to avoid immediate re-trigger
                    handleViolation("suspiciousTyping", "Suspicious typing behavior detected (High speed/Script)");
                }
            }

            // Handle restricted keys here too if needed, or separate handler
            handleRestrictedKeys(e);
        };

        // 4. Enforce Full Screen - (Logic simplified for this refactor)
        const enterFullScreen = () => {
            const elem = document.documentElement;
            if (elem.requestFullscreen) {
                elem.requestFullscreen().catch((err) => {
                    console.error("Fullscreen Error:", err);
                });
            } else if (elem.webkitRequestFullscreen) {
                elem.webkitRequestFullscreen();
            } else if (elem.msRequestFullscreen) {
                elem.msRequestFullscreen();
            }
        };

        let localFullScreenExitCount = 0;

        const handleFullScreenChange = () => {
            const isFS = !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
            if (!isFS) {
                localFullScreenExitCount++;
                
                // Count as a violation if repeated
                if (localFullScreenExitCount > 1) {
                    handleViolation("screenActivity", "Exited Full-Screen Mode");
                }
                
                // Use window.warningActive to manage swal state
                window.warningActive = true;
                swal({
                    title: "ACTION REQUIRED",
                    text: "Your exam is PAUSED. You must stay in full-screen mode at all times to avoid disqualification. Click below to continue.",
                    icon: "error",
                    button: "Re-enter Full-Screen",
                    closeOnClickOutside: false,
                    closeOnEsc: false,
                }).then(() => {
                    window.warningActive = false;
                    enterFullScreen();
                });
            }
        };

        // Persistent check every 2 seconds to ensure they haven't bypassed the event listener
        const fsInterval = setInterval(() => {
            if (disableProctoring) return;
            const isFS = !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
            
            // SweetAlert1 adds .swal-overlay. If it's not visible, we can safely show the fullscreen prompt.
            const isSwalVisible = document.querySelector('.swal-overlay--show-modal');
            
            if (!isFS && !isSwalVisible) {
                window.warningActive = false;
                handleFullScreenChange();
            }
        }, 2000);

        // 5. Restrict Screenshots & Inspect Element & Print Screen
        const handleRestrictedKeys = (e) => {
            // Print Screen
            if (e.key === 'PrintScreen') {
                e.preventDefault();
                handleViolation("screenActivity", "Screenshots are disabled!");
                try {
                    navigator.clipboard.writeText('').catch(err => console.warn('Clipboard clear failed', err));
                } catch (err) { }
            }

            // F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
            if (
                e.key === 'F12' ||
                (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) ||
                (e.ctrlKey && e.key === 'u')
            ) {
                e.preventDefault();
                handleViolation("screenActivity", "Developer tools are disabled!");
            }
        };

        // Attempt to enter full screen immediately
        enterFullScreen();

        // Add Event Listeners
        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleWindowBlur);
        document.addEventListener("copy", handleCopyPaste);
        document.addEventListener("cut", handleCopyPaste);
        document.addEventListener("paste", handleCopyPaste);
        document.addEventListener("contextmenu", handleContextMenu);
        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("keyup", handleRestrictedKeys);
        document.addEventListener("fullscreenchange", handleFullScreenChange);
        document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
        document.addEventListener("msfullscreenchange", handleFullScreenChange);

        // Cleanup
        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleWindowBlur);
            document.removeEventListener("copy", handleCopyPaste);
            document.removeEventListener("cut", handleCopyPaste);
            document.removeEventListener("paste", handleCopyPaste);
            document.removeEventListener("contextmenu", handleContextMenu);
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("keyup", handleRestrictedKeys);
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
            document.removeEventListener("webkitfullscreenchange", handleFullScreenChange);
            document.removeEventListener("msfullscreenchange", handleFullScreenChange);
            clearInterval(fsInterval);
        };
    }, [disableProctoring, examId, studentName]); 
};
