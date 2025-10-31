import React from 'react';

interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  value: number | string;
  min: string;
  max: string;
}

export const Slider: React.FC<SliderProps> = ({ label, value, ...props }) => {
  return (
    <div className="mb-4">
      <label className="block text-xs font-medium text-gray-400 mb-1">{label}: <span className="font-bold text-indigo-300">{value}</span></label>
      <input
        type="range"
        value={value}
        {...props}
        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
      />
    </div>
  );
};