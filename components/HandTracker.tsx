
import React, { useEffect, useRef } from 'react';
import { GestureState } from '../types';

interface HandTrackerProps {
  onGestureDetected: (gesture: GestureState) => void;
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onGestureDetected, videoRef, canvasRef }) => {
  const handsRef = useRef<any>(null);

  useEffect(() => {
    const loadMediaPipe = async () => {
      // Import MediaPipe via script tags to avoid complex bundling for this specific library
      const handsScript = document.createElement('script');
      handsScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
      const drawingScript = document.createElement('script');
      drawingScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js';
      const cameraScript = document.createElement('script');
      cameraScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';

      document.head.appendChild(handsScript);
      document.head.appendChild(drawingScript);
      document.head.appendChild(cameraScript);

      const checkLoaded = setInterval(() => {
        if ((window as any).Hands && (window as any).Camera) {
          clearInterval(checkLoaded);
          initHands();
        }
      }, 100);
    };

    const initHands = () => {
      const Hands = (window as any).Hands;
      const Camera = (window as any).Camera;
      const drawUtils = (window as any);

      const hands = new Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      hands.onResults((results: any) => {
        if (canvasRef.current) {
          const canvasCtx = canvasRef.current.getContext('2d')!;
          canvasCtx.save();
          canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            
            // Draw skeleton
            drawUtils.drawConnectors(canvasCtx, landmarks, (window as any).HAND_CONNECTIONS, {
              color: '#FFD700',
              lineWidth: 5,
            });
            drawUtils.drawLandmarks(canvasCtx, landmarks, {
              color: '#E0115F',
              lineWidth: 2,
              radius: 3,
            });

            // Logic for Fist vs Open Hand
            // Check if fingers are curled by comparing tips to PIP joints
            const fingers = [8, 12, 16, 20]; // Index, Middle, Ring, Pinky Tips
            const pips = [6, 10, 14, 18];    // PIP joints
            
            let extendedCount = 0;
            fingers.forEach((tip, idx) => {
              if (landmarks[tip].y < landmarks[pips[idx]].y) {
                extendedCount++;
              }
            });

            // Open hand: most fingers extended
            // Fist: most fingers curled
            if (extendedCount >= 3) {
              onGestureDetected(GestureState.EXPLODE);
            } else if (extendedCount <= 1) {
              onGestureDetected(GestureState.TREE);
            }
          }
          canvasCtx.restore();
        }
      });

      if (videoRef.current) {
        const camera = new Camera(videoRef.current, {
          onFrame: async () => {
            await hands.send({ image: videoRef.current! });
          },
          width: 1280,
          height: 720,
        });
        camera.start();
      }

      handsRef.current = hands;
    };

    loadMediaPipe();
  }, []);

  return null;
};

export default HandTracker;
