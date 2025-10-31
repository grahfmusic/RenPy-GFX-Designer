import React, { useState, useRef, useCallback, useEffect } from 'react';

interface ResizerProps {
  onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => void;
}

const Resizer: React.FC<ResizerProps> = ({ onMouseDown }) => (
  <div
    className="w-2 h-full cursor-col-resize bg-gray-700/50 hover:bg-indigo-500 transition-colors rounded-full"
    onMouseDown={onMouseDown}
  />
);

interface ResizableLayoutProps {
  left: React.ReactNode;
  center: React.ReactNode;
  right: React.ReactNode;
  initialLeftWidth?: number;
  initialRightWidth?: number;
}

export const ResizableLayout: React.FC<ResizableLayoutProps> = ({
  left,
  center,
  right,
  initialLeftWidth = 25,
  initialRightWidth = 25,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftWidth, setLeftWidth] = useState(initialLeftWidth);
  const [rightWidth, setRightWidth] = useState(initialRightWidth);
  
  const activeResizer = useRef<'left' | 'right' | null>(null);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!activeResizer.current || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const totalWidth = rect.width;
    
    if (activeResizer.current === 'left') {
        const newLeftWidth = ((event.clientX - rect.left) / totalWidth) * 100;
        // Constrain panel sizes to prevent collapsing
        if (newLeftWidth > 15 && (100 - newLeftWidth - rightWidth) > 20) {
            setLeftWidth(newLeftWidth);
        }
    } else { // 'right'
        const newRightWidth = ((rect.right - event.clientX) / totalWidth) * 100;
        if (newRightWidth > 15 && (100 - leftWidth - newRightWidth) > 20) {
            setRightWidth(newRightWidth);
        }
    }
  }, [leftWidth, rightWidth]);


  const handleMouseUp = useCallback(() => {
    activeResizer.current = null;
    document.body.style.cursor = 'default';
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);

  const handleMouseDown = (resizer: 'left' | 'right') => (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    activeResizer.current = resizer;
    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Cleanup event listeners on unmount
  useEffect(() => {
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const centerWidth = 100 - leftWidth - rightWidth;

  return (
    <div ref={containerRef} className="flex h-full w-full">
      <div style={{ flexBasis: `${leftWidth}%` }} className="flex-shrink-0 min-w-0 h-full">
        {left}
      </div>
      <Resizer onMouseDown={handleMouseDown('left')} />
      <div style={{ flexBasis: `${centerWidth}%` }} className="flex-grow min-w-0 h-full">
        {center}
      </div>
      <Resizer onMouseDown={handleMouseDown('right')} />
      <div style={{ flexBasis: `${rightWidth}%` }} className="flex-shrink-0 min-w-0 h-full">
        {right}
      </div>
    </div>
  );
};
