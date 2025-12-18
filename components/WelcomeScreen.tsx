
import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50 px-4">
      <div className="text-center space-y-8 max-w-2xl">
        <h1 className="gold-text text-6xl md:text-8xl font-bold tracking-widest font-serif">
          MERRY<br />CHRISTMAS
        </h1>
        <p className="text-gray-400 text-lg md:text-xl font-light italic">
          Control the jewels with your hands. Open for Nebula, Fist for Tree.
        </p>
        <button
          onClick={onStart}
          className="mt-12 group relative px-12 py-4 bg-red-700 hover:bg-red-600 transition-all duration-300 rounded-full text-white font-bold text-xl tracking-widest shadow-[0_0_20px_rgba(185,28,28,0.5)] active:scale-95"
        >
          <span className="relative z-10">START</span>
          <div className="absolute inset-0 rounded-full border border-red-400 animate-ping opacity-20 group-hover:opacity-40 transition-opacity"></div>
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
