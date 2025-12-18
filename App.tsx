
import React, { useState, useCallback, useRef } from 'react';
import Scene from './components/Scene';
import HandTracker from './components/HandTracker';
import UIOverlay from './components/UIOverlay';
import WelcomeScreen from './components/WelcomeScreen';
import { GestureState } from './types';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [currentGesture, setCurrentGesture] = useState<GestureState>(GestureState.EXPLODE);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleStart = () => {
    setStarted(true);
  };

  const onGestureDetected = useCallback((gesture: GestureState) => {
    setCurrentGesture(gesture);
  }, []);

  if (!started) {
    return <WelcomeScreen onStart={handleStart} />;
  }

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Scene gesture={currentGesture} />
      </div>

      {/* MediaPipe Tracker (Hidden Logic + Video element used by Canvas) */}
      <HandTracker 
        onGestureDetected={onGestureDetected} 
        videoRef={videoRef}
        canvasRef={canvasRef}
      />

      {/* UI Overlay */}
      <UIOverlay 
        gesture={currentGesture} 
        videoRef={videoRef}
        canvasRef={canvasRef}
      />
    </div>
  );
};

export default App;
