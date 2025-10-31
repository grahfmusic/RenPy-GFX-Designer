import React from 'react';
import { LockClosedIcon, LockOpenIcon } from '../icons/Icons';

export const LockButton: React.FC<{ locked: boolean; onClick: () => void; children: React.ReactNode }> = ({ locked, onClick, children }) => (
    <button onClick={onClick} className={`flex items-center justify-center text-xs px-3 py-1.5 rounded-full transition-colors ${locked ? 'bg-blue-600 text-white' : 'bg-[#4A5578] hover:bg-[#5a658f] text-gray-200'}`}>
        {locked ? <LockClosedIcon className="w-4 h-4 mr-1.5" /> : <LockOpenIcon className="w-4 h-4 mr-1.5" />}
        {children}
    </button>
);