export type Tab = 'Character' | 'Room' | 'UI';

export interface Point {
  x: number;
  y: number;
}

export type JointName = 
  | 'root' | 'spine' | 'neck' | 'head'
  | 'clav_l' | 'shoulder_l' | 'elbow_l' | 'wrist_l'
  | 'clav_r' | 'shoulder_r' | 'elbow_r' | 'wrist_r'
  | 'hip_l' | 'knee_l' | 'ankle_l'
  | 'hip_r' | 'knee_r' | 'ankle_r';

export type Joints = Record<JointName, Point>;

export type Bone = [JointName, JointName];

export interface RigData {
  joints: Joints;
  bones: Bone[];
}

export interface Preset {
  name: string;
  thumbnail?: string; // URL or placeholder
}

export interface AspectRatio {
  label: string;
  value: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
}

export interface UploadedImage {
  file: File;
  base64: string;
  mimeType: string;
}

export interface Selection {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ExtractedObject {
  id: string;
  imageUrl: string;
  animationFrames?: string[];
}
