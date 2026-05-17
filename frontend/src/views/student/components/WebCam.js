import React, { useRef, useState, useEffect } from 'react';
// tf & cocossd imports removed

import Webcam from 'react-webcam';
import { drawRect } from './utilities';
import { Box, Card } from '@mui/material';
import swal from 'sweetalert';
import html2canvas from 'html2canvas';
// Retained other imports
import { socket } from '../../../socket';

// UploadClient removed


export default function Home({ cheatingLog, updateCheatingLog, examId, studentName }) {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  // Ref to hold the latest cheatingLog state to avoid stale closures in intervals
  const cheatingLogRef = useRef(cheatingLog);
  const lastDetectionTimeRef = useRef({});
  const [screenshots, setScreenshots] = useState([]);

  // Initialize screenshots array when component mounts
  useEffect(() => {
    if (cheatingLog && cheatingLog.screenshots) {
      setScreenshots(cheatingLog.screenshots);
    }
  }, [cheatingLog]);

  // Update ref with latest cheatingLog state
  useEffect(() => {
    cheatingLogRef.current = cheatingLog;
  }, [cheatingLog]);

  // Join Exam Room
  useEffect(() => {
    if (examId) {
      console.log(`Joining socket room for exam: ${examId}`);
      socket.emit('join_exam', examId);
    }
  }, [examId]);

  const captureScreenshotAndUpload = async (type, evidenceImage, exactObject = null) => {
    let dataUrl;

    try {
      // Capture the entire browser webpage
      const pageCanvas = await html2canvas(document.body, {
        useCORS: true,
      });

      // Fix blank video issue in html2canvas by drawing the annotated webcam frame over the video element's position
      if (webcamRef.current && webcamRef.current.video && evidenceImage) {
        const video = webcamRef.current.video;
        const rect = video.getBoundingClientRect();

        const img = new Image();
        img.src = evidenceImage;
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve; // Continue even if image loading fails
        });

        const ctx = pageCanvas.getContext('2d');
        // Account for scrolling as html2canvas renders the full document
        ctx.drawImage(img, rect.left + window.scrollX, rect.top + window.scrollY, rect.width, rect.height);
      }

      dataUrl = pageCanvas.toDataURL('image/jpeg', 0.8); // 0.8 quality to save space
    } catch (e) {
      console.warn('Full page screenshot failed, falling back to webcam only:', e);
      dataUrl = evidenceImage;
    }

    const video = webcamRef.current?.video;

    if (!dataUrl) {
      if (
        !video ||
        video.readyState !== 4 || // ensure video is ready
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        console.warn('Video not ready for screenshot');
        return null;
      }

      const canvas = document.createElement('canvas'); // Create a temporary canvas
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height); // Draw video frame
      dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    }

    const filename = `cheating_${Date.now()}.jpg`;

    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: dataUrl, filename }),
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      console.log('✅ Uploaded to Local Server:', result.url);

      const screenshot = {
        url: result.url,
        type: type,
        detectedObject: exactObject,
        detectedAt: new Date()
      };

      // Update local screenshots state
      setScreenshots(prev => [...prev, screenshot]);

      return screenshot;
    } catch (error) {
      console.error('❌ Upload failed:', error);
      return null;
    }
  };

  const handleUserMedia = (stream) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      // Ensure AudioContext is running
      if (audioContext.state === 'suspended') {
        audioContext.resume().catch(e => console.warn('AudioContext resume failed:', e));
      }

      const analyser = audioContext.createAnalyser();
      const microphone = audioContext.createMediaStreamSource(stream);
      const javascriptNode = audioContext.createScriptProcessor(2048, 1, 1);

      analyser.smoothingTimeConstant = 0.8;
      analyser.fftSize = 1024;

      // Prevent garbage collection and feedback loop
      const gainNode = audioContext.createGain();
      gainNode.gain.value = 0;

      microphone.connect(analyser);
      analyser.connect(javascriptNode);
      javascriptNode.connect(gainNode);
      gainNode.connect(audioContext.destination);

      let localAudioWarningCount = 0;

      javascriptNode.onaudioprocess = () => {
        const array = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(array);

        let values = 0;
        let maxVolume = 0;
        const length = array.length;

        for (let i = 0; i < length; i++) {
          values += array[i];
          if (array[i] > maxVolume) {
            maxVolume = array[i];
          }
        }

        const average = values / length;

        // Trigger on loud spikes or sustained murmuring
        if (maxVolume > 80 || average > 10) {
          localAudioWarningCount++;
          if (localAudioWarningCount > 5) { // Trigger faster (~250ms of continuous sound)
            handleDetection('audioActivity', null); // Trigger violation
            localAudioWarningCount = 0; // Reset
          }
        } else {
          // gradually decrease count if silent to require continuous noise
          if (localAudioWarningCount > 0) localAudioWarningCount--;
        }
      };
    } catch (e) {
      console.error('Audio monitoring setup failed:', e);
    }
  };

  // Cleanup audio context on unmount
  useEffect(() => {
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try {
          const closePromise = audioContextRef.current.close();
          if (closePromise && closePromise.catch) {
            closePromise.catch(e => console.warn('AudioContext close error:', e));
          }
        } catch (e) {
          console.warn('AudioContext close error:', e);
        }
      }
    };
  }, []);

  const handleDetection = async (type, evidenceImage, exactObject = null) => {
    const now = Date.now();
    const lastTime = lastDetectionTimeRef.current[type] || 0;

    // Set a much shorter cooldown (5 seconds) for voice detection so it re-triggers easily during testing
    const cooldown = type === 'audioActivity' ? 5000 : 30000;

    if (now - lastTime >= cooldown) {
      lastDetectionTimeRef.current[type] = now;

      const violationMap = {
        noFace: 'Face Not Visible',
        multipleFace: 'Multiple Faces Detected',
        cellPhone: 'Cell Phone Detected',
        prohibitedObject: exactObject ? `${exactObject.charAt(0).toUpperCase() + exactObject.slice(1)} Detected` : 'Prohibited Object Detected',
        abnormalGaze: 'Abnormal Gaze',
        audioActivity: 'Audio Detected'
      };

      const readableViolation = violationMap[type] || type;



      const currentLog = cheatingLogRef.current || {};
      const currentCount = (Number(currentLog[`${type}Count`]) || 0) + 1;

      const violationDisplayNames = {
        noFace: 'Face Not Visible',
        multipleFace: 'Multiple Persons Detected',
        cellPhone: 'Mobile Phone Detected',
        prohibitedObject: exactObject ? `${exactObject} Detected` : 'Prohibited Object Detected',
        abnormalGaze: 'Abnormal Gaze',
        audioActivity: 'Noise Detected',
      };
      const detailName = violationDisplayNames[type] || 'Malpractice';

      // Update counts and violation event details
      updateCheatingLog({
        [`${type}Count`]: currentCount,
        lastViolationType: type,
        lastViolationDetail: detailName
      });

      // Socket notification for teacher
      if (examId && studentName) {
        socket.emit('violation', {
          examId,
          studentName,
          violationType: detailName,
          timestamp: Date.now()
        });
      }
    }
  };

  // Watch for any violation change and capture screenshot
  useEffect(() => {
    const log = cheatingLogRef.current || {};
    const total = (Number(log.noFaceCount) || 0) +
      (Number(log.multipleFaceCount) || 0) +
      (Number(log.cellPhoneCount) || 0) +
      (Number(log.prohibitedObjectCount) || 0) +
      (Number(log.screenActivityCount) || 0) +
      (Number(log.audioActivityCount) || 0) +
      (Number(log.keystrokeWarningCount) || 0) +
      (Number(log.suspiciousTypingCount) || 0) +
      (Number(log.abnormalGazeCount) || 0);

    if (total > 0 && total <= 20) { // Take screenshots for up to 20 violations to save bandwidth
      const capture = async () => {
        // Delay to wait for possible swal from TestPage
        await new Promise(r => setTimeout(r, 800));
        const screenshot = await captureScreenshotAndUpload(log.lastViolationType || 'General', null, log.lastViolationDetail);
        if (screenshot) {
          updateCheatingLog({ screenshots: [...(log.screenshots || []), screenshot] });
        }
      };
      capture();
    }
  }, [cheatingLog.noFaceCount, cheatingLog.multipleFaceCount, cheatingLog.cellPhoneCount,
  cheatingLog.prohibitedObjectCount, cheatingLog.screenActivityCount, cheatingLog.audioActivityCount,
  cheatingLog.keystrokeWarningCount, cheatingLog.suspiciousTypingCount, cheatingLog.abnormalGazeCount]);

  /* 
   * REPLACED COCO-SSD WITH REMOTE YOLO DETECTION 
   */

  const detectYolo = async () => {
    if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4) {
      const video = webcamRef.current.video;
      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;

      webcamRef.current.video.width = videoWidth;
      webcamRef.current.video.height = videoHeight;
      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;

      // Track continuous no face
      if (typeof window.noFaceStartTime === 'undefined') {
        window.noFaceStartTime = null;
      }

      // Capture frame for API
      const offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = videoWidth;
      offscreenCanvas.height = videoHeight;
      const ctx = offscreenCanvas.getContext('2d');
      ctx.drawImage(video, 0, 0, videoWidth, videoHeight);
      const imageSrc = offscreenCanvas.toDataURL('image/jpeg');

      try {
        // Send to Python Backend
        const response = await fetch('http://localhost:5001/detect', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ image: imageSrc }),
        });

        if (!response.ok) {
          console.warn('YOLO server error or not ready');
          return;
        }

        const detections = await response.json();

        // DRAW/LOG DEBUGGING
        if (detections.length > 0) {
          console.log('Detected objects:', detections.map(d => `${d.class} (${Math.round(d.score * 100)}%)`));
        }

        // Draw detections on the overlay canvas
        const ctxDraw = canvasRef.current.getContext('2d');
        ctxDraw.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        drawRect(detections, ctxDraw);

        // Prepare Annotated Image for Evidence (Video + Boxes)
        drawRect(detections, ctx);
        const annotatedImageSrc = offscreenCanvas.toDataURL('image/jpeg');

        // Process detections for proctoring logic
        let person_count = 0;
        let faceDetected = false;

        detections.forEach((element) => {
          const detectedClass = element.class?.toLowerCase();
          const score = element.score;

          // More robust phone detection checks
          const phoneClasses = ['cell phone', 'cellphone', 'mobile phone', 'telephone', 'remote'];
          if (phoneClasses.includes(detectedClass) && score > 0.25) {
            console.warn(`📱 Phone detected with class: ${detectedClass}, Score: ${score}`);
            handleDetection('cellPhone', annotatedImageSrc);
          }

          // Other prohibited items
          const prohibitedList = ['book', 'laptop', 'backpack', 'handbag', 'suitcase', 'scissors', 'tv', 'mouse', 'keyboard', 'headphones'];
          if (prohibitedList.includes(detectedClass) && score > 0.3) {
            const capitalizedObject = detectedClass.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            handleDetection('prohibitedObject', annotatedImageSrc, capitalizedObject);
          }

          if (detectedClass === 'person' && score > 0.3) {
            faceDetected = true;
            person_count++;

            // Gaze/Position Logic (unchanged)
            const [x, y, w, h] = element.bbox;
            const centerX = x + w / 2;
            const centerY = y + h / 2;

            // Simplified checking if face is centered
            const isLookingAway = centerX < 100 || centerX > 540 || centerY < 50 || centerY > 430;
            if (isLookingAway) {
              handleDetection('abnormalGaze', annotatedImageSrc);
            }
          }
        });

        if (!faceDetected) {
          if (!window.noFaceStartTime) {
            window.noFaceStartTime = Date.now();
          } else if (Date.now() - window.noFaceStartTime > 15000) {
            handleDetection('noFace', annotatedImageSrc);
          }
        } else {
          window.noFaceStartTime = null;
        }

        if (person_count > 1) {
          handleDetection('multipleFace', annotatedImageSrc);
        }
      } catch (error) {
        console.error('Error during YOLO detection:', error);
      }
    }
  };

  useEffect(() => {
    console.log('Starting remote YOLO detection...');
    const interval = setInterval(() => detectYolo(), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <Card variant="outlined" sx={{ position: 'relative', width: '100%', height: '100%', borderRadius: 0, backgroundColor: '#000', border: 'none' }}>
        <Webcam
          ref={webcamRef}
          audio={true}
          muted={true}
          screenshotFormat="image/jpeg"
          onUserMedia={handleUserMedia}
          videoConstraints={{
            width: 640,
            height: 480,
            facingMode: 'user',
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 10,
          }}
        />
      </Card>
    </Box>
  );
}

// Helper to convert base64 to File
function dataURLtoFile(dataUrl, fileName) {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], fileName, { type: mime });
}
