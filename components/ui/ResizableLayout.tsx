import React, { useState, useRef, useCallback, useEffect } from 'react';

interface ResizerProps {
  onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => void;
}

const Resizer: React.FC<ResizerProps> = ({ onMouseDown }) => (
  <div
    className="w-1.5 h-full cursor-col-resize bg-transparent hover:bg-blue-500/50 transition-colors duration-200 flex-shrink-0"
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
  initialLeftWidth = 18,
  initialRightWidth = 18,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftWidth, setLeftWidth] = useState(initialLeftWidth);
  const [rightWidth, setRightWidth] = useState(initialRightWidth);
  const [activeResizer, setActiveResizer] = useState<'left' | 'right' | null>(null);

  const MIN_SIDE_WIDTH = 10;
  const MIN_CENTER_WIDTH = 15;

  const handleMouseDown = useCallback((resizer: 'left' | 'right') => (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    setActiveResizer(resizer);
  }, []);

  useEffect(() => {
    if (!activeResizer) {
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
        if (!containerRef.current) return;
        
        const rect = containerRef.current.getBoundingClientRect();
        const totalWidth = rect.width;

        if (activeResizer === 'left') {
            const newLeftWidth = ((event.clientX - rect.left) / totalWidth) * 100;
            if (newLeftWidth >= MIN_SIDE_WIDTH && (100 - newLeftWidth - rightWidth) >= MIN_CENTER_WIDTH) {
                setLeftWidth(newLeftWidth);
            }
        } else { // 'right'
            const newRightWidth = ((rect.right - event.clientX) / totalWidth) * 100;
            if (newRightWidth >= MIN_SIDE_WIDTH && (100 - leftWidth - newRightWidth) >= MIN_CENTER_WIDTH) {
                setRightWidth(newRightWidth);
            }
        }
    };

    const handleMouseUp = () => {
        setActiveResizer(null);
    };

    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
        document.body.style.cursor = 'default';
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [activeResizer, leftWidth, rightWidth]);

  const centerWidth = 100 - leftWidth - rightWidth;

  return (
    <div ref={containerRef} className="flex h-full w-full">
      <div style={{ flexBasis: `${leftWidth}%` }} className="flex-shrink-0 min-w-0 h-full overflow-hidden bg-[#2F3652] text-gray-200">
        {left}
      </div>
      <Resizer onMouseDown={handleMouseDown('left')} />
      <div style={{ flexBasis: `${centerWidth}%` }} className="flex-grow min-w-0 h-full overflow-hidden bg-white text-gray-800">
        {center}
      </div>
      <Resizer onMouseDown={handleMouseDown('right')} />
      <div style={{ flexBasis: `${rightWidth}%` }} className="flex-shrink-0 min-w-0 h-full overflow-hidden bg-[#2F3652] text-gray-200">
        {right}
      </div>
    </div>
  );
};