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
        className={`flex items-center px-3 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ease-in-out relative
            ${isActive
                ? 'text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
    >
        {icon}
        <span className="ml-2">{label}</span>
         {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full"></div>}
    </button>
);

interface TabsProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
}

export const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
    const iconClass = "w-5 h-5";
    return (
        <div className="flex space-x-2">
            <TabButton label="Character" isActive={activeTab === 'Character'} onClick={() => setActiveTab('Character')} icon={<CharacterIcon className={iconClass} />} />
            <TabButton label="Room" isActive={activeTab === 'Room'} onClick={() => setActiveTab('Room')} icon={<RoomIcon className={iconClass} />} />
            <TabButton label="UI" isActive={activeTab === 'UI'} onClick={() => setActiveTab('UI')} icon={<UIIcon className={iconClass} />} />
        </div>
    );
};