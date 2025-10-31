import React, { useState } from 'react';
import { Tab } from './types';
import { Tabs } from './components/ui/Tabs';
import { CharacterGenerator } from './components/CharacterGenerator';
import { RoomGenerator } from './components/RoomGenerator';
import { UIDesigner } from './components/UIDesigner';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('Character');

  const renderContent = () => {
    switch (activeTab) {
      case 'Character':
        return <CharacterGenerator />;
      case 'Room':
        return <RoomGenerator />;
      case 'UI':
        return <UIDesigner />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen w-screen bg-white text-gray-800 flex flex-col">
      <header className="flex-shrink-0 bg-[#2F3652] backdrop-blur-sm border-b border-black/20 z-10">
        <div className="mx-auto px-4">
            <div className="flex items-center justify-between h-14">
                <div className="flex items-center space-x-4">
                    <h1 className="text-lg font-bold text-white">Ren'Py AI Asset Generator</h1>
                </div>
                <div className="flex-grow flex justify-center">
                     <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
                </div>
                <div className="w-1/4"> {/* Spacer */} </div>
            </div>
        </div>
      </header>
      <main className="flex-grow overflow-hidden">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;