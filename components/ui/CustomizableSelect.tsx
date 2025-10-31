import React from 'react';
import { Select } from './Select';
import { Preset } from '../../types';

interface CustomizableSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Preset[];
  value: string;
  onValueChange: (value: string) => void;
  customValue: string;
  onCustomValueChange: (value: string) => void;
  disabled?: boolean;
}

export const CustomizableSelect: React.FC<CustomizableSelectProps> = ({ 
    label, 
    options, 
    value, 
    onValueChange, 
    customValue, 
    onCustomValueChange, 
    disabled = false
}) => {
    const customOption: Preset = { name: 'Custom' };
    const allOptions = [...options, customOption];

    const isCustomSelected = value === 'Custom';

    return (
        <div>
            <Select 
                label={label}
                options={allOptions}
                value={value}
                onChange={(e) => onValueChange(e.target.value)}
                disabled={disabled}
            />
            {isCustomSelected && (
                <input
                    type="text"
                    value={customValue}
                    onChange={(e) => onCustomValueChange(e.target.value)}
                    className="w-full bg-[#3a4163] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white mt-1.5 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                    placeholder={`Enter custom ${label.toLowerCase()}...`}
                    disabled={disabled}
                />
            )}
        </div>
    );
};