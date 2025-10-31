
import React from 'react';
import { Tab } from '../../types';
import { CharacterIcon, RoomIcon, UIIcon } from '../icons/Icons';

interface TabButtonProps {
    label: Tab;
    isActive: boolean;
    onClick: () => void;
    icon: React.ReactNode;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick, icon }) => (
    <button
        onClick={onClick}
        className={`flex items-center px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200 ease-in-out
            ${isActive
                ? 'border-indigo-500 text-indigo-300'
                : 'border-transparent text-gray-400 hover:text-white hover:border-gray-500'
            }`}
    >
        {icon}
        <span className="ml-2">{label}</span>
    </button>
);

interface TabsProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
}

export const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
    const iconClass = "w-5 h-5";
    return (
        <div className="flex border-b border-gray-700">
            <TabButton label="Character" isActive={activeTab === 'Character'} onClick={() => setActiveTab('Character')} icon={<CharacterIcon className={iconClass} />} />
            <TabButton label="Room" isActive={activeTab === 'Room'} onClick={() => setActiveTab('Room')} icon={<RoomIcon className={iconClass} />} />
            <TabButton label="UI" isActive={activeTab === 'UI'} onClick={() => setActiveTab('UI')} icon={<UIIcon className={iconClass} />} />
        </div>
    );
};
