
import React, { useState } from 'react';
import { Panel } from './ui/Panel';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { GenerateIcon } from './icons/Icons';
import { UI_THEME_PRESETS } from '../constants';

export const UIDesigner: React.FC = () => {
    const [isLoading, setIsLoading] = useState(false);

    return (
        <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
            {/* Left Sidebar */}
            <div className="lg:col-span-3 space-y-4">
                <Panel title="Theme">
                    <Select label="UI Theme Preset" options={UI_THEME_PRESETS} value={UI_THEME_PRESETS[0].name} onChange={()=>{}}/>
                </Panel>
                 <Panel title="Tokens">
                   <p className="text-xs text-gray-400">Color, typography, and spacing controls will be available here.</p>
                </Panel>
                <Panel title="Export">
                    <Button disabled className="w-full mt-4" icon={<GenerateIcon />}>
                        Generate UI Pack
                    </Button>
                </Panel>
            </div>

            {/* Center Canvas */}
            <div className="lg:col-span-9 flex flex-col items-center justify-center bg-gray-900/50 rounded-lg p-4">
                <div className="text-center text-gray-500">
                    <GenerateIcon className="w-16 h-16 mx-auto mb-2"/>
                    <p>UI Designer coming soon</p>
                    <p className="text-xs mt-1">Design and export complete, themed UI packs for Ren'Py.</p>
                </div>
            </div>
        </div>
    );
};
