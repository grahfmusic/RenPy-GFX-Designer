import React, { useState, useCallback } from 'react';
import {
  ART_STYLE_PRESETS,
  LINE_TREATMENT_PRESETS,
  SHADING_PRESETS,
  OUTFIT_SETS,
  POSE_LIBRARY,
  INITIAL_RIG_DATA,
  ASPECT_RATIOS
} from '../constants';
import { Panel } from './ui/Panel';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { PoseSketcher } from './PoseSketcher';
import { GenerateIcon, LockClosedIcon, LockOpenIcon } from './icons/Icons';
import { RigData, AspectRatio, UploadedImage } from '../types';
import { generateImage, editImage, analyzeImage } from '../services/geminiService';
import { Toggle } from './ui/Toggle';
import { ResizableLayout } from './ui/ResizableLayout';

const LockButton: React.FC<{ locked: boolean; onClick: () => void; children: React.ReactNode }> = ({ locked, onClick, children }) => (
    <button onClick={onClick} className={`flex items-center text-xs px-3 py-1.5 rounded-full transition-colors ${locked ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}>
        {locked ? <LockClosedIcon className="w-4 h-4 mr-1.5" /> : <LockOpenIcon className="w-4 h-4 mr-1.5" />}
        {children}
    </button>
);

const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            const mimeType = result.split(',')[0].split(':')[1].split(';')[0];
            resolve({ base64, mimeType });
        };
        reader.onerror = error => reject(error);
    });
};

export const CharacterGenerator: React.FC = () => {
    const [characterId, setCharacterId] = useState('hana_01');
    const [seed, setSeed] = useState(Math.floor(Math.random() * 1000000));
    const [artStyle, setArtStyle] = useState(ART_STYLE_PRESETS[0].name);
    const [lineTreatment, setLineTreatment] = useState(LINE_TREATMENT_PRESETS[0].name);
    const [shading, setShading] = useState(SHADING_PRESETS[0].name);
    const [outfit, setOutfit] = useState(OUTFIT_SETS[0].name);
    const [pose, setPose] = useState(POSE_LIBRARY[0].name);
    const [expression, setExpression] = useState('neutral');
    
    const [locks, setLocks] = useState({ face: true, palette: true, proportions: false, outfit: false });
    
    const [rigData, setRigData] = useState<RigData>(INITIAL_RIG_DATA);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio['value']>('3:4');
    
    const [editPrompt, setEditPrompt] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    
    const [referenceImage, setReferenceImage] = useState<UploadedImage | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState('');
    const [isAnalysisThinking, setIsAnalysisThinking] = useState(false);

    const handleGenerate = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        
        let poseDescription = `The character is in a '${pose}' pose. `;
        // A more detailed description could be generated from rigData here
        // For example: "The left wrist is at (${rigData.joints.wrist_l.x}, ${rigData.joints.wrist_l.y})..."

        const prompt = `
            Full body character sprite for a visual novel.
            Character ID: ${characterId}.
            Appearance: ${analysisResult || 'A young woman with dark hair.'}
            Art Style: ${artStyle}, ${lineTreatment} line art, ${shading} shading.
            Outfit: Wearing a ${outfit}.
            Pose: ${poseDescription}.
            Expression: ${expression}.
            Clean, transparent background.
        `;

        try {
            const imageUrl = await generateImage(prompt, aspectRatio);
            setGeneratedImage(imageUrl);
        } catch (err) {
            setError('Failed to generate image. Please check your API key and try again.');
        } finally {
            setIsLoading(false);
        }
    }, [characterId, artStyle, lineTreatment, shading, outfit, pose, expression, rigData, aspectRatio, analysisResult]);

    const handleEdit = async () => {
        if (!generatedImage || !editPrompt) return;
        setIsEditing(true);
        setError(null);
        try {
            const base64Data = generatedImage.split(',')[1];
            const mimeType = generatedImage.split(',')[0].split(':')[1].split(';')[0];
            const newImageUrl = await editImage(base64Data, mimeType, editPrompt);
            setGeneratedImage(newImageUrl);
            setEditPrompt('');
        } catch (err) {
            setError('Failed to edit image.');
        } finally {
            setIsEditing(false);
        }
    };
    
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setAnalysisResult('');
            try {
                const { base64, mimeType } = await fileToBase64(file);
                setReferenceImage({ file, base64, mimeType });
            } catch (err) {
                setError("Failed to read image file.");
            }
        }
    };

    const handleAnalyze = async () => {
        if (!referenceImage) return;
        setIsAnalyzing(true);
        setError(null);
        setAnalysisResult('');
        try {
            const result = await analyzeImage(
                referenceImage.base64, 
                referenceImage.mimeType, 
                "Describe this character's appearance, body type, age, gender presentation, and clothing style for an AI art prompt.",
                isAnalysisThinking
            );
            setAnalysisResult(result);
        } catch (err) {
            setError('Failed to analyze image.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const LeftPanel = (
        <div className="space-y-4 overflow-y-auto h-full pr-2">
            <Panel title="Character">
                <input type="text" value={characterId} onChange={e => setCharacterId(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm" placeholder="Character ID" />
            </Panel>
            
            <Panel title="Reference Image">
                <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-xs file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-900/50 file:text-indigo-300 hover:file:bg-indigo-900/80" />
                {referenceImage && <img src={URL.createObjectURL(referenceImage.file)} alt="Reference" className="mt-2 rounded-md max-h-40" />}
                {referenceImage && (
                    <div className="mt-2 space-y-2">
                        <Toggle enabled={isAnalysisThinking} setEnabled={setIsAnalysisThinking}>Thinking Mode</Toggle>
                        <p className="text-xs text-gray-500 -mt-1">Uses a more powerful model for complex image analysis.</p>
                        <Button onClick={handleAnalyze} disabled={isAnalyzing} className="w-full text-xs" variant="secondary">{isAnalyzing ? 'Analyzing...' : 'Analyze Reference'}</Button>
                    </div>
                )}
                {analysisResult && <p className="text-xs mt-2 p-2 bg-gray-900/50 rounded-md">{analysisResult}</p>}
            </Panel>

            <Panel title="Presets">
                <Select label="Art Style" options={ART_STYLE_PRESETS} value={artStyle} onChange={e => setArtStyle(e.target.value)} />
                <Select label="Line Treatment" options={LINE_TREATMENT_PRESETS} value={lineTreatment} onChange={e => setLineTreatment(e.target.value)} />
                <Select label="Shading" options={SHADING_PRESETS} value={shading} onChange={e => setShading(e.target.value)} />
                <Select label="Outfit Set" options={OUTFIT_SETS} value={outfit} onChange={e => setOutfit(e.target.value)} />
            </Panel>

            <Panel title="Pose & Expression">
                <Select label="Pose" options={POSE_LIBRARY} value={pose} onChange={e => setPose(e.target.value)} />
                <label className="block text-xs font-medium text-gray-400 mb-1">Expression</label>
                <input type="text" value={expression} onChange={e => setExpression(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm" />
            </Panel>
            
            <Panel title="Rendering & Generation">
                <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-400 mb-1">Seed</label>
                    <input type="number" value={seed} onChange={e => setSeed(Number(e.target.value))} className="w-full bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Aspect Ratio</label>
                    <div className="grid grid-cols-3 gap-2">
                        {ASPECT_RATIOS.map(ar => (
                            <button key={ar.value} onClick={() => setAspectRatio(ar.value)} className={`text-xs p-1 rounded ${aspectRatio === ar.value ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                                {ar.label}
                            </button>
                        ))}
                    </div>
                </div>
                <Button onClick={handleGenerate} disabled={isLoading} className="w-full mt-4" icon={<GenerateIcon />}>
                    {isLoading ? 'Generating...' : 'Generate Sprite'}
                </Button>
            </Panel>
        </div>
    );

    const CenterPanel = (
        <div className="flex flex-col items-center justify-center bg-gray-900/50 rounded-lg p-4 h-full">
            <div className="flex-grow flex items-center justify-center w-full relative">
                {generatedImage ? (
                    <img src={generatedImage} alt="Generated Sprite" className="max-w-full max-h-full object-contain rounded-lg" />
                ) : (
                    <div className="text-center text-gray-500">
                        <GenerateIcon className="w-16 h-16 mx-auto mb-2"/>
                        <p>Generated image will appear here</p>
                    </div>
                )}
                {isLoading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg"><div className="w-16 h-16 border-4 border-t-indigo-500 border-gray-600 rounded-full animate-spin"></div></div>}
            </div>
            {error && <div className="mt-2 text-sm text-red-400 bg-red-900/50 p-2 rounded-md">{error}</div>}
            {generatedImage && (
                <div className="w-full mt-4">
                    <Panel title="Image Editing">
                        <div className="flex gap-2">
                            <input type="text" value={editPrompt} onChange={e => setEditPrompt(e.target.value)} className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm" placeholder="e.g., Add a retro filter, remove background..." />
                            <Button onClick={handleEdit} disabled={isEditing || !editPrompt} variant="secondary">
                                {isEditing ? 'Editing...' : 'Apply Edit'}
                            </Button>
                        </div>
                    </Panel>
                </div>
            )}
        </div>
    );

    const RightPanel = (
        <div className="space-y-4 overflow-y-auto h-full pl-2">
            <Panel title="Pose Sketcher">
                <div className="flex justify-center">
                    <PoseSketcher rigData={rigData} onRigUpdate={setRigData} width={280} height={280} />
                </div>
            </Panel>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Panel title="Consistency Locks">
                    <div className="grid grid-cols-2 gap-2">
                        <LockButton locked={locks.face} onClick={() => setLocks(p => ({...p, face: !p.face}))}>Face</LockButton>
                        <LockButton locked={locks.palette} onClick={() => setLocks(p => ({...p, palette: !p.palette}))}>Palette</LockButton>
                        <LockButton locked={locks.proportions} onClick={() => setLocks(p => ({...p, proportions: !p.proportions}))}>Proportions</LockButton>
                        <LockButton locked={locks.outfit} onClick={() => setLocks(p => ({...p, outfit: !p.outfit}))}>Outfit</LockButton>
                    </div>
                </Panel>
                <Panel title="Export">
                    <p className="text-xs text-gray-400 mb-2">Export functionality for Ren'Py and other engines will be configured here.</p>
                    <Button variant="secondary" className="w-full" disabled>Export Spritesheet</Button>
                </Panel>
            </div>
        </div>
    );

    return (
        <div className="h-full p-4">
            <ResizableLayout
                left={LeftPanel}
                center={CenterPanel}
                right={RightPanel}
            />
        </div>
    );
};
