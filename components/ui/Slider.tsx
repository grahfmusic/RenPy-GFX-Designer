import React from 'react';

interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  value: number | string;
  min: string;
  max: string;
}

export const Slider: React.FC<SliderProps> = ({ label, value, ...props }) => {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}: <span className="font-semibold text-blue-300">{value}</span></label>
      <input
        type="range"
        value={value}
        {...props}
        className="w-full h-1.5 bg-[#4A5578] rounded-lg appearance-none cursor-pointer accent-blue-500"
      />
    </div>
  );
};