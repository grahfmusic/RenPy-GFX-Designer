import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Panel } from './ui/Panel';
import { Button } from './ui/Button';
import { GenerateIcon, ExportIcon, RoomIcon, AnimationIcon, DownloadIcon, TrashIcon, ScanIcon, SaveIcon, LoadIcon, LayersIcon } from './icons/Icons';
import { ART_STYLE_PRESETS, CAMERA_ANGLE_PRESETS, LIGHTING_PRESETS, RESOLUTION_PRESETS, FILE_FORMATS, PALETTE_PRESETS, DITHERING_PRESETS, SHOT_TYPE_PRESETS } from '../constants';
import { generateImage, editImage, removeBackground, segmentAllObjects, extractPaletteFromImage, separateLayers, analyzeImage, generateDescriptivePrompt } from '../services/geminiService';
import { UploadedImage, Selection, AspectRatio, ExtractedObject } from '../types';
import { CustomizableSelect } from './ui/CustomizableSelect';
import { Toggle } from './ui/Toggle';
import { Slider } from './ui/Slider';
import { ResizableLayout } from './ui/ResizableLayout';
import { LockButton } from './ui/LockButton';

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

const downloadImage = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

const AnimationModal: React.FC<{
    object: ExtractedObject;
    onClose: () => void;
    onAnimationComplete: (objectId: string, frames: string[]) => void;
}> = ({ object, onClose, onAnimationComplete }) => {
    const [prompt, setPrompt] = useState('glowing softly');
    const [frameCount, setFrameCount] = useState(4);
    const [generatedFrames, setGeneratedFrames] = useState<string[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentFrame, setCurrentFrame] = useState(0);

    useEffect(() => {
        if (generatedFrames.length > 1) {
            const interval = setInterval(() => {
                setCurrentFrame(prev => (prev + 1) % generatedFrames.length);
            }, 200); // 5 FPS
            return () => clearInterval(interval);
        }
    }, [generatedFrames]);

    const handleGenerate = useCallback(async () => {
        setIsGenerating(true);
        setError(null);
        const frames: string[] = [];
        setGeneratedFrames(frames);
        try {
            const base64 = object.imageUrl.split(',')[1];
            const mimeType = object.imageUrl.split(',')[0].split(':')[1].split(';')[0];
            for (let i = 0; i < frameCount; i++) {
                const animPrompt = `This is frame ${i + 1} of a ${frameCount}-frame animation. The object should be '${prompt}'. Make a very subtle change from the original image to progress the animation.`;
                const newFrame = await editImage(base64, mimeType, animPrompt);
                frames.push(newFrame);
                setGeneratedFrames([...frames]);
            }
            onAnimationComplete(object.id, frames);
        } catch (err)
        {
            setError('Failed to generate animation frames.');
        } finally {
            setIsGenerating(false);
        }
    }, [object.id, object.imageUrl, frameCount, prompt, onAnimationComplete]);

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl text-gray-200" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold mb-4">Animate Object</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center justify-center bg-gray-900/50 rounded-md p-2">
                         <p className="text-xs text-gray-400 mb-2">Preview</p>
                        <img 
                            src={generatedFrames.length > 0 ? generatedFrames[currentFrame] : object.imageUrl} 
                            alt="Object Preview" 
                            className="max-w-full max-h-48 object-contain"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Animation Prompt</label>
                        <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm mb-3"/>
                        
                        <Slider label="Frames" value={frameCount} min="2" max="12" onChange={e => setFrameCount(Number(e.target.value))} />
                        
                        <Button onClick={handleGenerate} disabled={isGenerating} className="w-full" icon={<AnimationIcon/>}>
                            {isGenerating ? `Generating Frame ${generatedFrames.length + 1}...` : 'Generate Animation'}
                        </Button>

                         {generatedFrames.length > 0 && (
                            <Button onClick={() => generatedFrames.forEach((frame, i) => downloadImage(frame, `anim_${object.id}_frame_${i+1}.png`))} className="w-full mt-2" variant="secondary" icon={<DownloadIcon />}>
                                Download Frames
                            </Button>
                        )}
                    </div>
                </div>
                 {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
                <Button onClick={onClose} variant="ghost" className="mt-4">Close</Button>
            </div>
        </div>
    );
};


export const RoomGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('A cozy, modern apartment living room, anime style, day time.');
    const [seed, setSeed] = useState(Math.floor(Math.random() * 1000000));
    
    // Style States
    const [isStyleEnabled, setIsStyleEnabled] = useState(true);
    const [cameraAngle, setCameraAngle] = useState(CAMERA_ANGLE_PRESETS[0].name);
    const [customCameraAngle, setCustomCameraAngle] = useState('');
    const [shotType, setShotType] = useState(SHOT_TYPE_PRESETS[0].name);
    const [customShotType, setCustomShotType] = useState('');
    const [artStyle, setArtStyle] = useState(ART_STYLE_PRESETS[0].name);
    const [customArtStyle, setCustomArtStyle] = useState('');
    const [lighting, setLighting] = useState(LIGHTING_PRESETS[0].name);
    const [customLighting, setCustomLighting] = useState('');
    const [resolution, setResolution] = useState(RESOLUTION_PRESETS[0].name);
    const [customResolution, setCustomResolution] = useState('');
    
    // Palette States
    const [isPaletteEnabled, setIsPaletteEnabled] = useState(true);
    const [palette, setPalette] = useState(PALETTE_PRESETS[0].name);
    const [customPalette, setCustomPalette] = useState('');
    const [colorCount, setColorCount] = useState(16);
    const [dithering, setDithering] = useState(DITHERING_PRESETS[0].name);
    const [customDithering, setCustomDithering] = useState('');
    const [ditherStrength, setDitherStrength] = useState(50);
    const [isFindingColors, setIsFindingColors] = useState(false);
    
    // Generation States
    const [generatedRoom, setGeneratedRoom] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isDetecting, setIsDetecting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Selection States
    const [selection, setSelection] = useState<Selection | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
    const imageRef = useRef<HTMLImageElement>(null);
    const loadInputRef = useRef<HTMLInputElement>(null);
    
    // Editing States
    const [editPrompt, setEditPrompt] = useState('');
    const [editAction, setEditAction] = useState<'add' | 'remove' | 'export' | 'style' | 'layers' | null>(null);
    const [extractedObjects, setExtractedObjects] = useState<ExtractedObject[]>([]);
    
    // Animation States
    const [animatingObject, setAnimatingObject] = useState<ExtractedObject | null>(null);
    const [exportFormat, setExportFormat] = useState('PNG');

    // Scene-wide Style State
    const [sceneStylePrompt, setSceneStylePrompt] = useState('');

    // New states for analysis
    const [referenceImage, setReferenceImage] = useState<UploadedImage | null>(null);
    const [analysisResult, setAnalysisResult] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isAnalysisThinking, setIsAnalysisThinking] = useState(false);

    // New state for generation thinking mode
    const [isGenerationThinking, setIsGenerationThinking] = useState(false);

    // Lock states
    const [locks, setLocks] = useState({ palette: true, layout: true, lighting: false, style: false });

    const getAspectRatioValue = useCallback((): number => {
        let resString = resolution;
        if (resolution === 'Custom') {
            resString = customResolution;
        }
    
        // Matches '1280x720' or '1280X720'
        const whMatch = resString.match(/(\d+)[xX](\d+)/);
        if (whMatch) {
            const [, w, h] = whMatch.map(Number);
            if (h > 0) return w / h;
        }
    
        // Matches '(16:9)'
        const ratioMatch = resString.match(/\((\d+):(\d+)\)/);
        if (ratioMatch) {
            const [, w, h] = ratioMatch.map(Number);
            if (h > 0) return w / h;
        }
        
        return 16 / 9; // Default aspect ratio if no match
    }, [resolution, customResolution]);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedRoom(null);
        setSelection(null);
        setExtractedObjects([]);
        try {
            const finalResolution = resolution === 'Custom' ? customResolution : resolution;
            const match = finalResolution.match(/\((\d+:\d+)\)/);
            const aspectRatioForApi: AspectRatio['value'] = match ? (match[1] as AspectRatio['value']) : '16:9';
            
            let finalPrompt = prompt;
            if (analysisResult) {
                finalPrompt = `First, consider this description of a reference image: "${analysisResult}". Now, generate an image based on the following prompt, incorporating ideas and styles from the reference description: "${prompt}"`;
            }


            if (isStyleEnabled) {
                const finalArtStyle = artStyle === 'Custom' ? customArtStyle : artStyle;
                const finalCameraAngle = cameraAngle === 'Custom' ? customCameraAngle : cameraAngle;
                const finalShotType = shotType === 'Custom' ? customShotType : shotType;
                const finalLighting = lighting === 'Custom' ? customLighting : lighting;
                finalPrompt += `. Art style: ${finalArtStyle}. Camera Angle: ${finalCameraAngle}. Shot Type: ${finalShotType}. Lighting: ${finalLighting}.`;
            }

            if (isPaletteEnabled) {
                const finalPalette = palette === 'Custom' ? customPalette : palette;
                finalPrompt += ` Use a ${finalPalette} color palette with a maximum of ${colorCount} colors.`;
                
                const finalDithering = dithering === 'Custom' ? customDithering : dithering;
                if (finalDithering !== 'None') {
                    finalPrompt += ` Apply ${finalDithering} dithering with ${ditherStrength}% strength.`
                }
            }

            finalPrompt += ` Seed: ${seed}.`;
            
            if (isGenerationThinking) {
                const descriptivePrompt = await generateDescriptivePrompt(finalPrompt);
                finalPrompt = descriptivePrompt;
            }

            const imageUrl = await generateImage(finalPrompt, aspectRatioForApi);
            setGeneratedRoom(imageUrl);
        } catch (err) {
            setError('Failed to generate room. Please check your API key.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const getCoords = useCallback((e: React.MouseEvent): { x: number, y: number } => {
        const image = imageRef.current;
        if (!image) return { x: -1, y: -1 };
        const rect = image.getBoundingClientRect();
        const imageAspectRatio = image.naturalWidth / image.naturalHeight;
        const containerAspectRatio = rect.width / rect.height;
        let renderedWidth = rect.width, renderedHeight = rect.height, offsetX = 0, offsetY = 0;
        if (imageAspectRatio > containerAspectRatio) {
            renderedHeight = rect.width / imageAspectRatio;
            offsetY = (rect.height - renderedHeight) / 2;
        } else {
            renderedWidth = rect.height * imageAspectRatio;
            offsetX = (rect.width - renderedWidth) / 2;
        }
        const clientX = e.clientX - rect.left - offsetX;
        const clientY = e.clientY - rect.top - offsetY;
        if (clientX < 0 || clientY < 0 || clientX > renderedWidth || clientY > renderedHeight) return { x: -1, y: -1 };
        const scaleX = image.naturalWidth / renderedWidth;
        const scaleY = image.naturalHeight / renderedHeight;
        return { x: clientX * scaleX, y: clientY * scaleY };
    }, []);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        const coords = getCoords(e);
        if (coords.x === -1) return; 
        setIsDrawing(true);
        setStartPoint(coords);
        setSelection(null);
    }, [getCoords]);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!isDrawing) return;
        const currentPoint = getCoords(e);
        if (currentPoint.x === -1) return;
        const newSelection: Selection = {
            x: Math.min(startPoint.x, currentPoint.x),
            y: Math.min(startPoint.y, currentPoint.y),
            width: Math.abs(startPoint.x - currentPoint.x),
            height: Math.abs(startPoint.y - currentPoint.y),
        };
        setSelection(newSelection);
    }, [isDrawing, startPoint, getCoords]);

    const handleMouseUp = useCallback(() => {
        if (isDrawing && selection && selection.width < 5 && selection.height < 5) {
            const CLICK_AREA_SIZE = 64;
            const centerX = selection.x + selection.width / 2;
            const centerY = selection.y + selection.height / 2;
            const clickSelection: Selection = {
                x: Math.max(0, centerX - CLICK_AREA_SIZE / 2),
                y: Math.max(0, centerY - CLICK_AREA_SIZE / 2),
                width: CLICK_AREA_SIZE,
                height: CLICK_AREA_SIZE,
            };
            if (imageRef.current) {
                if (clickSelection.x + clickSelection.width > imageRef.current.naturalWidth) clickSelection.width = imageRef.current.naturalWidth - clickSelection.x;
                if (clickSelection.y + clickSelection.height > imageRef.current.naturalHeight) clickSelection.height = imageRef.current.naturalHeight - clickSelection.y;
            }
            performEdit('export', clickSelection);
            setSelection(null);
        }
        setIsDrawing(false);
    }, [isDrawing, selection]);

    const cropImage = (imageUrl: string, sel: Selection): Promise<{ dataUrl: string, mimeType: string }> => {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = imageUrl;
            img.onload = () => {
                canvas.width = sel.width;
                canvas.height = sel.height;
                ctx!.drawImage(img, sel.x, sel.y, sel.width, sel.height, 0, 0, sel.width, sel.height);
                const dataUrl = canvas.toDataURL('image/png');
                const mimeType = 'image/png';
                resolve({ dataUrl, mimeType });
            };
        });
    };

    const performEdit = async (action: 'add' | 'remove' | 'export', selOverride?: Selection) => {
        const currentSelection = selOverride || selection;
        if (!generatedRoom || !currentSelection) return;
        setIsEditing(true);
        setError(null);
        setEditAction(action);
        try {
            const base64 = generatedRoom.split(',')[1];
            const mimeType = generatedRoom.split(',')[0].split(':')[1].split(';')[0];
            
            if (action === 'export') {
                const { dataUrl, mimeType: croppedMimeType } = await cropImage(generatedRoom, currentSelection);
                const objectUrl = await removeBackground(
                    base64,
                    mimeType,
                    dataUrl.split(',')[1],
                    croppedMimeType
                );
                const newObject: ExtractedObject = { id: `obj_${Date.now()}`, imageUrl: objectUrl };
                setExtractedObjects(prev => [...prev, newObject]);
            } else {
                let finalPrompt = '';
                if (action === 'add') {
                     finalPrompt = `In the provided image, inpaint a new object: '${editPrompt}'. Place it within the bounding box defined by x: ${Math.round(currentSelection.x)}, y: ${Math.round(currentSelection.y)}, width: ${Math.round(currentSelection.width)}, height: ${Math.round(currentSelection.height)}. The new object must seamlessly integrate with the scene, matching the existing art style, color palette, lighting, and shadows. Return the full, modified image.`;
                } else if (action === 'remove') {
                    finalPrompt = `In the provided image, remove the object inside the region defined by x: ${Math.round(currentSelection.x)}, y: ${Math.round(currentSelection.y)}, width: ${Math.round(currentSelection.width)}, height: ${Math.round(currentSelection.height)}. Fill the background seamlessly and realistically. Return the full image.`;
                }
                const newRoomUrl = await editImage(base64, mimeType, finalPrompt);
                setGeneratedRoom(newRoomUrl);
            }
        } catch (err) {
            setError(`Failed to ${action} object.`);
        } finally {
            setIsEditing(false);
            setEditAction(null);
            setEditPrompt('');
            if (!selOverride) setSelection(null);
        }
    };
    
    const handleDetectAllObjects = async () => {
        if (!generatedRoom) return;
        setIsDetecting(true);
        setError(null);
        setEditAction('layers');
        try {
            const base64 = generatedRoom.split(',')[1];
            const mimeType = generatedRoom.split(',')[0].split(':')[1].split(';')[0];
            const objectUrls = await segmentAllObjects(base64, mimeType);
            const newObjects: ExtractedObject[] = objectUrls.map(url => ({ id: `obj_${Date.now()}_${Math.random()}`, imageUrl: url }));
            setExtractedObjects(prev => [...prev, ...newObjects]);
        } catch(err) {
            setError("Failed to detect objects.");
        } finally {
            setIsDetecting(false);
            setEditAction(null);
        }
    };

    const handleApplySceneStyle = async () => {
        if (!generatedRoom || !sceneStylePrompt) return;
        setIsEditing(true);
        setError(null);
        setEditAction('style');
        try {
            const base64 = generatedRoom.split(',')[1];
            const mimeType = generatedRoom.split(',')[0].split(':')[1].split(';')[0];
            
            let prompt = `Redraw this entire image based on this new instruction: ${sceneStylePrompt}. It is critical to keep the existing composition and objects the same, but alter the image according to the instruction.`;
            
            if (locks.style) {
                prompt += " IMPORTANT: Keep the original art style (e.g., line work, textures, rendering technique) exactly the same.";
            }
            if (locks.palette) {
                prompt += " IMPORTANT: Keep the original color palette exactly as it is.";
            }
            if (locks.lighting) {
                prompt += " IMPORTANT: Keep the original lighting conditions (time of day, shadows, light sources) the same.";
            }
            if (locks.layout) {
                prompt += " IMPORTANT: The architectural layout and positioning of major objects must not change.";
            }
            
            const newRoomUrl = await editImage(base64, mimeType, prompt);
            setGeneratedRoom(newRoomUrl);
            setSceneStylePrompt('');
        } catch (err) {
            setError('Failed to apply new style.');
        } finally {
            setIsEditing(false);
            setEditAction(null);
        }
    };
    
    const handleSeparateLayers = async () => {
        if (!generatedRoom) return;
        setIsDetecting(true);
        setError(null);
        setEditAction('layers');
        try {
            const base64 = generatedRoom.split(',')[1];
            const mimeType = generatedRoom.split(',')[0].split(':')[1].split(';')[0];
            const layerUrls = await separateLayers(base64, mimeType);
            const newLayers: ExtractedObject[] = layerUrls.map((url, index) => ({ id: `layer_${Date.now()}_${index}`, imageUrl: url }));
            setExtractedObjects(prev => [...prev, ...newLayers]);
        } catch (err) {
            setError('Failed to separate layers.');
        } finally {
            setIsDetecting(false);
            setEditAction(null);
        }
    };
    
    const handleRemoveExtractedObject = (id: string) => setExtractedObjects(prev => prev.filter(obj => obj.id !== id));
    const handleAnimationComplete = (objectId: string, frames: string[]) => setExtractedObjects(prev => prev.map(obj => obj.id === objectId ? { ...obj, animationFrames: frames } : obj));
    
    const handleExportScene = () => {
        if (generatedRoom) downloadImage(generatedRoom, `background.${exportFormat.toLowerCase()}`);
        extractedObjects.forEach((obj, i) => {
            downloadImage(obj.imageUrl, `object_${i + 1}.png`);
            obj.animationFrames?.forEach((frame, j) => downloadImage(frame, `object_${i+1}_anim_frame_${j+1}.png`));
        });
    };

    const handleSaveRoom = () => {
        const roomState = { prompt, seed, artStyle, palette, dithering, generatedRoom, extractedObjects, resolution, isStyleEnabled, isPaletteEnabled, cameraAngle, customCameraAngle, customArtStyle, lighting, customLighting, customResolution, customPalette, colorCount, customDithering, ditherStrength, shotType, customShotType };
        const blob = new Blob([JSON.stringify(roomState, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        downloadImage(url, `renpy-room-save-${Date.now()}.json`);
        URL.revokeObjectURL(url);
    };

    const handleLoadRoom = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') throw new Error("File is not valid text.");
                const savedState = JSON.parse(text);
                if (!savedState.prompt || !savedState.generatedRoom) throw new Error("Invalid save file format.");
                setPrompt(savedState.prompt); setSeed(savedState.seed || 12345);
                setArtStyle(savedState.artStyle || ART_STYLE_PRESETS[0].name); setPalette(savedState.palette || PALETTE_PRESETS[0].name);
                setDithering(savedState.dithering || DITHERING_PRESETS[0].name); setGeneratedRoom(savedState.generatedRoom);
                setExtractedObjects(savedState.extractedObjects || []); setResolution(savedState.resolution || RESOLUTION_PRESETS[0].name);
                setIsStyleEnabled(savedState.isStyleEnabled ?? true); setIsPaletteEnabled(savedState.isPaletteEnabled ?? true);
                setCameraAngle(savedState.cameraAngle || CAMERA_ANGLE_PRESETS[0].name); setCustomCameraAngle(savedState.customCameraAngle || '');
                setShotType(savedState.shotType || SHOT_TYPE_PRESETS[0].name); setCustomShotType(savedState.customShotType || '');
                setCustomArtStyle(savedState.customArtStyle || ''); setLighting(savedState.lighting || LIGHTING_PRESETS[0].name);
                setCustomLighting(savedState.customLighting || ''); setCustomResolution(savedState.customResolution || '');
                setCustomPalette(savedState.customPalette || ''); setColorCount(savedState.colorCount || 16);
                setCustomDithering(savedState.customDithering || ''); setDitherStrength(savedState.ditherStrength || 50);
                setError(null); setSelection(null);
            } catch (err: any) {
                setError(`Failed to load file: ${err.message}`);
            }
        };
        reader.readAsText(file);
        if(loadInputRef.current) loadInputRef.current.value = '';
    };

    const handleFindBestColors = async () => {
        if (!generatedRoom) return;
        setIsFindingColors(true);
        setError(null);
        try {
            const base64 = generatedRoom.split(',')[1];
            const mimeType = generatedRoom.split(',')[0].split(':')[1].split(';')[0];
            const paletteDescription = await extractPaletteFromImage(base64, mimeType, colorCount);
            setPalette('Custom');
            setCustomPalette(paletteDescription);
        } catch (err) {
            setError('Failed to extract palette from image.');
        } finally {
            setIsFindingColors(false);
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
                "Describe the key elements, art style, mood, and composition of this room image for an AI art prompt.",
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
        <div className="flex flex-col h-full pr-2">
            <div className="flex-grow space-y-3 overflow-y-auto">
                <Panel title="Project" collapsible={false}>
                    <div className="flex gap-2">
                        <Button onClick={handleSaveRoom} className="w-full" variant="secondary" icon={<SaveIcon />}>Save</Button>
                        <Button as="label" className="w-full cursor-pointer" variant="secondary" icon={<LoadIcon />}>
                            Load<input type="file" accept=".json" ref={loadInputRef} onChange={handleLoadRoom} className="hidden" />
                        </Button>
                    </div>
                </Panel>
                <Panel title="Image Analysis">
                    <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-xs file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600/30 file:text-blue-200 hover:file:bg-blue-600/50" />
                    {referenceImage && <img src={URL.createObjectURL(referenceImage.file)} alt="Reference" className="mt-2 rounded-md max-h-32 w-full object-contain" />}
                    {referenceImage && (
                        <div className="mt-2 space-y-2">
                            <Toggle enabled={isAnalysisThinking} setEnabled={setIsAnalysisThinking}>
                                Thinking Mode
                            </Toggle>
                            <p className="text-xs text-gray-400 -mt-1">More powerful model for complex analysis.</p>
                            <Button onClick={handleAnalyze} disabled={isAnalyzing} className="w-full text-xs" variant="secondary">{isAnalyzing ? 'Analyzing...' : 'Analyze Reference'}</Button>
                        </div>
                    )}
                    {analysisResult && <p className="text-xs mt-2 p-2 bg-black/20 rounded-md">{analysisResult}</p>}
                </Panel>
                <div className="grid grid-cols-1 gap-3">
                    <Panel title="Generation Prompt">
                        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} className="w-full bg-[#3a4163] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" placeholder="Describe the room..."></textarea>
                        <div className="mt-2 space-y-2">
                            <Toggle enabled={isGenerationThinking} setEnabled={setIsGenerationThinking}>Thinking Mode</Toggle>
                            <p className="text-xs text-gray-400 mt-1">Expand prompt for more detailed results.</p>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">Seed</label>
                                <input type="number" value={seed} onChange={e => setSeed(Number(e.target.value))} className="w-full bg-[#3a4163] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" />
                            </div>
                            <Button onClick={handleGenerate} disabled={isLoading} className="w-full !mt-3" icon={<GenerateIcon />}>
                                {isLoading ? 'Generating...' : 'Generate Room'}
                            </Button>
                        </div>
                    </Panel>
                    <Panel title="Style & Output">
                        <Toggle enabled={isStyleEnabled} setEnabled={setIsStyleEnabled}>Enable Stylization</Toggle>
                        <div className="mt-3 space-y-3">
                            <CustomizableSelect label="Camera Angle" options={CAMERA_ANGLE_PRESETS} value={cameraAngle} onValueChange={setCameraAngle} customValue={customCameraAngle} onCustomValueChange={setCustomCameraAngle} disabled={!isStyleEnabled} />
                            <CustomizableSelect label="Shot Type" options={SHOT_TYPE_PRESETS} value={shotType} onValueChange={setShotType} customValue={customShotType} onCustomValueChange={setCustomShotType} disabled={!isStyleEnabled} />
                            <CustomizableSelect label="Art Style" options={ART_STYLE_PRESETS} value={artStyle} onValueChange={setArtStyle} customValue={customArtStyle} onCustomValueChange={setCustomArtStyle} disabled={!isStyleEnabled} />
                            <CustomizableSelect label="Lighting" options={LIGHTING_PRESETS} value={lighting} onValueChange={setLighting} customValue={customLighting} onCustomValueChange={setCustomLighting} disabled={!isStyleEnabled} />
                            <CustomizableSelect label="Resolution" options={RESOLUTION_PRESETS} value={resolution} onValueChange={setResolution} customValue={customResolution} onCustomValueChange={setCustomResolution} disabled={!isStyleEnabled} />
                        </div>
                    </Panel>
                    <Panel title="Palette & Dithering" defaultCollapsed={true}>
                        <Toggle enabled={isPaletteEnabled} setEnabled={setIsPaletteEnabled}>Enable Palette/Dither</Toggle>
                        <div className="mt-3 space-y-3">
                            <CustomizableSelect label="Palette Preset" options={PALETTE_PRESETS} value={palette} onValueChange={setPalette} customValue={customPalette} onCustomValueChange={setCustomPalette} disabled={!isPaletteEnabled} />
                            <Slider label="Max Colors" value={colorCount} min="2" max="256" onChange={e => setColorCount(Number(e.target.value))} disabled={!isPaletteEnabled} />
                            <Button onClick={handleFindBestColors} disabled={!generatedRoom || isFindingColors || !isPaletteEnabled} variant="ghost" className="w-full text-xs py-1">
                                {isFindingColors ? 'Analyzing...' : 'Find Best Colors from Image'}
                            </Button>
                            <hr className="border-white/10 my-1"/>
                            <CustomizableSelect label="Dithering" options={DITHERING_PRESETS} value={dithering} onValueChange={setDithering} customValue={customDithering} onCustomValueChange={setCustomDithering} disabled={!isPaletteEnabled}/>
                            <Slider label="Dither Strength" value={ditherStrength} min="0" max="100" onChange={e => setDitherStrength(Number(e.target.value))} disabled={!isPaletteEnabled || dithering === 'None'} />
                        </div>
                    </Panel>
                </div>
            </div>
            <div className="flex-shrink-0 pt-3">
                <Panel title="Scene Export">
                    <CustomizableSelect label="Background Format" options={FILE_FORMATS} value={exportFormat} onValueChange={setExportFormat} customValue={exportFormat} onCustomValueChange={setExportFormat} />
                    <Button onClick={handleExportScene} disabled={!generatedRoom && extractedObjects.length === 0} className="w-full mt-2" variant="secondary" icon={<ExportIcon/>}>Export Scene</Button>
                </Panel>
            </div>
        </div>
    );

    const CenterPanel = (
        <div className="flex flex-col items-center justify-center bg-gray-50 rounded-xl p-4 h-full">
            <div className="flex-grow w-full h-full relative flex items-center justify-center" onMouseUp={handleMouseUp}>
                {generatedRoom ? (
                    <div className="relative w-full h-full" onMouseDown={handleMouseDown} onMouseMove={handleMouseMove}>
                        <img ref={imageRef} src={generatedRoom} alt="Generated Room" className="max-w-full max-h-full object-contain select-none cursor-crosshair" />
                        {selection && ( <div className="absolute border-2 border-dashed border-red-500 pointer-events-none" style={{ left: `${(selection.x / imageRef.current!.naturalWidth) * 100}%`, top: `${(selection.y / imageRef.current!.naturalHeight) * 100}%`, width: `${(selection.width / imageRef.current!.naturalWidth) * 100}%`, height: `${(selection.height / imageRef.current!.naturalHeight) * 100}%` }} /> )}
                    </div>
                ) : (
                    <div className="w-full h-full flex items-center justify-center p-4">
                        <div
                            className="w-full h-full max-w-full max-h-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center"
                            style={{ aspectRatio: `${getAspectRatioValue()}` }}
                        >
                            <div className="text-center text-gray-500">
                                <RoomIcon className="w-12 h-12 mx-auto mb-2 text-gray-400"/>
                                <p>Generated room will appear here</p>
                                <p className="text-xs mt-1">Configure your scene and click "Generate Room".</p>
                            </div>
                        </div>
                    </div>
                )}
                {(isLoading || isEditing || isDetecting) && <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg"><div className="w-12 h-12 border-4 border-t-blue-500 border-gray-200 rounded-full animate-spin"></div></div>}
            </div>
            {error && <div className="mt-2 text-xs text-red-500 bg-red-100 p-2 rounded-md w-full">{error}</div>}
        </div>
    );

    const RightPanel = (
        <div className="space-y-3 overflow-y-auto h-full pl-2">
            <Panel title="Consistency Locks" className="md:col-span-2">
                <div className="grid grid-cols-2 gap-2">
                    <LockButton locked={locks.palette} onClick={() => setLocks(p => ({...p, palette: !p.palette}))}>Palette</LockButton>
                    <LockButton locked={locks.layout} onClick={() => setLocks(p => ({...p, layout: !p.layout}))}>Layout</LockButton>
                    <LockButton locked={locks.lighting} onClick={() => setLocks(p => ({...p, lighting: !p.lighting}))}>Lighting</LockButton>
                    <LockButton locked={locks.style} onClick={() => setLocks(p => ({...p, style: !p.style}))}>Style</LockButton>
                </div>
            </Panel>
            
            <Panel title="Scene Actions" className="md:col-span-2">
                <div className="space-y-2">
                    <p className="text-xs text-gray-400 mb-1">Apply a style or edit to the entire scene.</p>
                    <div className="flex items-center gap-2">
                        <input type="text" value={sceneStylePrompt} onChange={e => setSceneStylePrompt(e.target.value)} className="flex-grow bg-[#3a4163] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" placeholder="e.g., 'make it nighttime', 'add rain'"/>
                        <Button onClick={handleApplySceneStyle} disabled={!sceneStylePrompt || !generatedRoom || isEditing} variant="secondary">{isEditing && editAction === 'style' ? '...' : 'Apply'}</Button>
                    </div>
                    <hr className="border-white/10 my-2"/>
                    <Button onClick={handleSeparateLayers} disabled={!generatedRoom || isDetecting} className="w-full" variant="secondary" icon={<LayersIcon />}>{isDetecting && editAction === 'layers' ? 'Separating...' : 'Separate Layers (BG/MG/FG)'}</Button>
                </div>
            </Panel>
                
            {selection && !isDrawing && (
                <div className="md:col-span-2">
                    <Panel title="Selection Actions">
                        <div className="space-y-2">
                            <p className="text-xs text-gray-400">An area is selected. Choose an action.</p>
                            <div className="flex items-center gap-2">
                                <input type="text" value={editPrompt} onChange={e => setEditPrompt(e.target.value)} className="flex-grow bg-[#3a4163] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" placeholder="e.g., a retro CRT monitor..."/>
                                <Button onClick={() => performEdit('add')} disabled={!editPrompt || isEditing} variant="secondary">{isEditing && editAction === 'add' ? '...' : 'Add'}</Button>
                            </div>
                            <Button onClick={() => performEdit('remove')} disabled={isEditing} className="w-full" variant="secondary">{isEditing && editAction === 'remove' ? 'Removing...' : 'Remove Object'}</Button>
                            <Button onClick={() => performEdit('export')} disabled={isEditing} className="w-full" variant="secondary" icon={<ExportIcon/>}>{isEditing && editAction === 'export' ? 'Exporting...' : 'Export Selected Object'}</Button>
                        </div>
                    </Panel>
                </div>
            )}

            <div className="md:col-span-2">
                <Panel title="Extracted Objects">
                    <Button onClick={handleDetectAllObjects} disabled={!generatedRoom || isDetecting} className="w-full mb-2" variant="secondary" icon={<ScanIcon />}>{isDetecting && editAction === 'layers' ? 'Detecting...' : 'Detect All Objects'}</Button>
                    {extractedObjects.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {extractedObjects.map((obj) => (
                            <div key={obj.id} className="bg-black/20 p-1 rounded-md space-y-1 relative group">
                                <img src={obj.imageUrl} alt={`Object ${obj.id}`} className="w-full h-auto object-contain"/>
                                <button onClick={() => handleRemoveExtractedObject(obj.id)} className="absolute top-1 right-1 bg-red-800/50 hover:bg-red-700 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4" /></button>
                                <Button onClick={() => setAnimatingObject(obj)} variant="ghost" className="w-full text-xs py-1" icon={<AnimationIcon className="w-4 h-4" />}>Animate</Button>
                            </div>
                        ))}
                    </div>
                    ) : ( <p className="text-xs text-gray-500 text-center">Exported objects will appear here.</p> )}
                </Panel>
            </div>
        </div>
    );
    

    return (
        <div className="h-full p-4">
            {animatingObject && <AnimationModal object={animatingObject} onClose={() => setAnimatingObject(null)} onAnimationComplete={handleAnimationComplete} />}
            <ResizableLayout 
                left={LeftPanel}
                center={CenterPanel}
                right={RightPanel}
            />
        </div>
    );
};