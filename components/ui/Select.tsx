
import React from 'react';
import { ChevronDownIcon } from '../icons/Icons';
import { Preset } from '../../types';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Preset[];
  value: string;
}

export const Select: React.FC<SelectProps> = ({ label, options, value, ...props }) => {
  return (
    <div className="mb-4">
      <label className="block text-xs font-medium text-gray-400 mb-1">{label}</label>
      <div className="relative">
        <select
          className="block w-full pl-3 pr-10 py-2 text-sm bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-white appearance-none"
          value={value}
          {...props}
        >
          {options.map((option) => (
            <option key={option.name} value={option.name}>{option.name}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
          <ChevronDownIcon className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
