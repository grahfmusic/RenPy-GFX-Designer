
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
    <div className="h-screen w-screen bg-gray-900 text-gray-200 flex flex-col">
      <header className="flex-shrink-0 bg-gray-800/30 backdrop-blur-sm border-b border-gray-700/50 shadow-lg z-10">
        <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center">
                    <h1 className="text-xl font-bold text-white mr-6">Ren'Py AI Asset Generator</h1>
                </div>
                <div>
                     <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
                </div>
                <div className="w-1/3"> {/* Spacer */} </div>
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