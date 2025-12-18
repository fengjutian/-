
import React from 'react';
import { GestureState } from '../types';

interface UIOverlayProps {
  gesture: GestureState;
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ gesture, videoRef, canvasRef }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8">
      {/* Top Title */}
      <div className="w-full text-center">
        <h1 className="gold-text text-4xl md:text-6xl font-bold tracking-[0.3em] font-serif drop-shadow-2xl">
          MERRY CHRISTMAS
        </h1>
      </div>

      {/* Bottom Section */}
      <div className="flex items-end justify-between">
        {/* Monitoring System */}
        <div className="relative">
          {/* Status Lights */}
          <div className="flex gap-4 mb-4 ml-2">
            <div className={`flex flex-col items-center transition-all duration-3