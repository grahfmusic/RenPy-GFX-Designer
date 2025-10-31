
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { RigData, Point, JointName } from '../types';

interface PoseSketcherProps {
  rigData: RigData;
  onRigUpdate: (newRigData: RigData) => void;
  width?: number;
  height?: number;
}

const JOINT_RADIUS = 6;
const BONE_COLOR = "#6366f1"; // Indigo-500
const JOINT_COLOR = "#f59e0b"; // Amber-500
const JOINT_HOVER_COLOR = "#facc15"; // Yellow-400
const JOINT_DRAG_COLOR = "#fef08a"; // Yellow-200

export const PoseSketcher: React.FC<PoseSketcherProps> = ({
  rigData,
  onRigUpdate,
  width = 512,
  height = 512,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [draggingJoint, setDraggingJoint] = useState<JointName | null>(null);
  const [hoveredJoint, setHoveredJoint] = useState<JointName | null>(null);

  const getCanvasCoordinates = useCallback((e: React.MouseEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, width, height);
    
    // Draw bones
    ctx.strokeStyle = BONE_COLOR;
    ctx.lineWidth = 3;
    rigData.bones.forEach(([startJoint, endJoint]) => {
      const start = rigData.joints[startJoint];
      const end = rigData.joints[endJoint];
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    });

    // Draw joints
    Object.entries(rigData.joints).forEach(([name, pos]) => {
      const jointName = name as JointName;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, JOINT_RADIUS, 0, 2 * Math.PI);
      if (draggingJoint === jointName) {
        ctx.fillStyle = JOINT_DRAG_COLOR;
      } else if (hoveredJoint === jointName) {
        ctx.fillStyle = JOINT_HOVER_COLOR;
      } else {
        ctx.fillStyle = JOINT_COLOR;
      }
      ctx.fill();
    });
  }, [rigData, draggingJoint, hoveredJoint, width, height]);

  useEffect(() => {
    draw();
  }, [draw]);

  const findJointAtPosition = (pos: Point): JointName | null => {
    let closestJoint: JointName | null = null;
    let minDistance = Infinity;

    for (const name in rigData.joints) {
        const jointName = name as JointName;
        const jointPos = rigData.joints[jointName];
        const distance = Math.sqrt(Math.pow(pos.x - jointPos.x, 2) + Math.pow(pos.y - jointPos.y, 2));
        if (distance < JOINT_RADIUS * 2 && distance < minDistance) {
            minDistance = distance;
            closestJoint = jointName;
        }
    }
    return closestJoint;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getCanvasCoordinates(e);
    const joint = findJointAtPosition(pos);
    if (joint) {
      setDraggingJoint(joint);
    }
  };

  const handleMouseUp = () => {
    setDraggingJoint(null);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getCanvasCoordinates(e);
    if (draggingJoint) {
      const newJoints = {
        ...rigData.joints,
        [draggingJoint]: { x: pos.x, y: pos.y },
      };
      onRigUpdate({ ...rigData, joints: newJoints });
    } else {
      const joint = findJointAtPosition(pos);
      setHoveredJoint(joint);
      canvasRef.current!.style.cursor = joint ? 'grab' : 'default';
    }
  };

  const handleMouseLeave = () => {
    setDraggingJoint(null);
    setHoveredJoint(null);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-2 relative" style={{ width: width + 4, height: height + 4 }}>
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="rounded"
        />
    </div>
  );
};
