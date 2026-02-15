
import React, { useRef, useState, useEffect } from 'react';
import { BoardData, ToolType, Point, Token, Path } from '../types';
import { VIEW_BOX_WIDTH, VIEW_BOX_HEIGHT, COURT_SPECS } from '../constants';

interface TacticsBoardProps {
  board: BoardData;
  onUpdate: (board: BoardData) => void;
  activeTool: ToolType;
  activeColor: string;
}

const TacticsBoard: React.FC<TacticsBoardProps> = ({
  board,
  onUpdate,
  activeTool,
  activeColor
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<Path | null>(null);
  const [draggedTokenId, setDraggedTokenId] = useState<string | null>(null);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);

  const getPointerPos = (e: React.PointerEvent | PointerEvent): Point => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = VIEW_BOX_WIDTH / rect.width;
    const scaleY = VIEW_BOX_HEIGHT / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const pos = getPointerPos(e);

    if (activeTool === 'pen') {
      setIsDrawing(true);
      const newPath: Path = {
        id: crypto.randomUUID(),
        color: activeColor,
        points: [pos],
        width: 3
      };
      setCurrentPath(newPath);
    } else if (activeTool === 'player' || activeTool === 'ball') {
      const newToken: Token = {
        id: crypto.randomUUID(),
        type: activeTool,
        color: activeColor,
        x: pos.x,
        y: pos.y
      };
      onUpdate({
        ...board,
        tokens: [...board.tokens, newToken]
      });
      setSelectedTokenId(newToken.id);
    } else if (activeTool === 'select') {
      // Background click logic handled in handleBgClick
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const pos = getPointerPos(e);

    if (isDrawing && currentPath) {
      setCurrentPath(prev => {
        if (!prev) return null;
        return {
          ...prev,
          points: [...prev.points, pos]
        };
      });
    }

    if (draggedTokenId) {
      onUpdate({
        ...board,
        tokens: board.tokens.map(t => 
          t.id === draggedTokenId ? { ...t, x: pos.x, y: pos.y } : t
        )
      });
    }
  };

  const handlePointerUp = () => {
    if (isDrawing && currentPath) {
      onUpdate({
        ...board,
        paths: [...board.paths, currentPath]
      });
      setCurrentPath(null);
      setIsDrawing(false);
    }
    setDraggedTokenId(null);
  };

  const deleteToken = (id: string) => {
    onUpdate({
      ...board,
      tokens: board.tokens.filter(t => t.id !== id)
    });
    setSelectedTokenId(null);
  };

  const handleBgClick = (e: React.MouseEvent) => {
    if (e.target === svgRef.current) {
      setSelectedTokenId(null);
    }
  };

  const renderCourt = () => {
    switch (board.courtType) {
      case 'football':
        return (
          <>
            <rect width="100%" height="100%" fill="none" stroke="white" strokeWidth="4" />
            <line x1={VIEW_BOX_WIDTH/2} y1="0" x2={VIEW_BOX_WIDTH/2} y2={VIEW_BOX_HEIGHT} stroke="white" strokeWidth="2" />
            <circle cx={VIEW_BOX_WIDTH/2} cy={VIEW_BOX_HEIGHT/2} r="60" fill="none" stroke="white" strokeWidth="2" />
            {/* Left Penalty Area */}
            <rect x="0" y={VIEW_BOX_HEIGHT/2 - 120} width="160" height="240" fill="none" stroke="white" strokeWidth="2" />
            <rect x="0" y={VIEW_BOX_HEIGHT/2 - 60} width="50" height="120" fill="none" stroke="white" strokeWidth="2" />
            <path d="M 160,190 A 80,80 0 0 1 160,310" fill="none" stroke="white" strokeWidth="2" />
            {/* Right Penalty Area */}
            <rect x={VIEW_BOX_WIDTH - 160} y={VIEW_BOX_HEIGHT/2 - 120} width="160" height="240" fill="none" stroke="white" strokeWidth="2" />
            <rect x={VIEW_BOX_WIDTH - 50} y={VIEW_BOX_HEIGHT/2 - 60} width="50" height="120" fill="none" stroke="white" strokeWidth="2" />
            <path d="M 840,190 A 80,80 0 0 0 840,310" fill="none" stroke="white" strokeWidth="2" />
          </>
        );
      case 'basketball':
        return (
          <>
            <rect width="100%" height="100%" fill="none" stroke="#f97316" strokeWidth="4" />
            <line x1={VIEW_BOX_WIDTH/2} y1="0" x2={VIEW_BOX_WIDTH/2} y2={VIEW_BOX_HEIGHT} stroke="#f97316" strokeWidth="2" />
            <circle cx={VIEW_BOX_WIDTH/2} cy={VIEW_BOX_HEIGHT/2} r="60" fill="none" stroke="#f97316" strokeWidth="2" />
            {/* Three point lines */}
            <path d={`M 0,80 L 100,80 A 250,250 0 0 1 100,420 L 0,420`} fill="none" stroke="#f97316" strokeWidth="2" />
            <path d={`M 1000,80 L 900,80 A 250,250 0 0 0 900,420 L 1000,420`} fill="none" stroke="#f97316" strokeWidth="2" />
            {/* Keys */}
            <rect x="0" y={VIEW_BOX_HEIGHT/2 - 60} width="190" height="120" fill="none" stroke="#f97316" strokeWidth="2" />
            <circle cx="190" cy={VIEW_BOX_HEIGHT/2} r="60" fill="none" stroke="#f97316" strokeWidth="2" />
            <rect x={VIEW_BOX_WIDTH - 190} y={VIEW_BOX_HEIGHT/2 - 60} width="190" height="120" fill="none" stroke="#f97316" strokeWidth="2" />
            <circle cx={VIEW_BOX_WIDTH - 190} cy={VIEW_BOX_HEIGHT/2} r="60" fill="none" stroke="#f97316" strokeWidth="2" />
          </>
        );
      case 'handball':
      default:
        return (
          <>
            <rect width="100%" height="100%" fill="none" stroke="white" strokeWidth="4" />
            <line x1={VIEW_BOX_WIDTH/2} y1="0" x2={VIEW_BOX_WIDTH/2} y2={VIEW_BOX_HEIGHT} stroke="white" strokeWidth="2" />
            <circle cx={VIEW_BOX_WIDTH/2} cy={VIEW_BOX_HEIGHT/2} r="10" fill="white" />
            {/* Left Goal Area (6m) */}
            <path d={`M 0,${VIEW_BOX_HEIGHT/2 - 150} A 150,150 0 0 1 0,${VIEW_BOX_HEIGHT/2 + 150}`} fill="none" stroke="white" strokeWidth="3" />
            <path d={`M 0,${VIEW_BOX_HEIGHT/2 - 225} A 225,225 0 0 1 0,${VIEW_BOX_HEIGHT/2 + 225}`} fill="none" stroke="white" strokeWidth="2" strokeDasharray="10,10" />
            <line x1="175" y1={VIEW_BOX_HEIGHT/2 - 20} x2="175" y2={VIEW_BOX_HEIGHT/2 + 20} stroke="white" strokeWidth="3" />
            {/* Right Goal Area (6m) */}
            <path d={`M ${VIEW_BOX_WIDTH},${VIEW_BOX_HEIGHT/2 - 150} A 150,150 0 0 0 ${VIEW_BOX_WIDTH},${VIEW_BOX_HEIGHT/2 + 150}`} fill="none" stroke="white" strokeWidth="3" />
            <path d={`M ${VIEW_BOX_WIDTH},${VIEW_BOX_HEIGHT/2 - 225} A 225,225 0 0 0 ${VIEW_BOX_WIDTH},${VIEW_BOX_HEIGHT/2 + 225}`} fill="none" stroke="white" strokeWidth="2" strokeDasharray="10,10" />
            <line x1={VIEW_BOX_WIDTH - 175} y1={VIEW_BOX_HEIGHT/2 - 20} x2={VIEW_BOX_WIDTH - 175} y2={VIEW_BOX_HEIGHT/2 + 20} stroke="white" strokeWidth="3" />
          </>
        );
    }
  };

  return (
    <div className="w-full h-full relative select-none touch-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_BOX_WIDTH} ${VIEW_BOX_HEIGHT}`}
        className="w-full h-full cursor-crosshair"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={handleBgClick}
      >
        {renderCourt()}

        {/* Existing Paths */}
        {board.paths.map(path => (
          <polyline
            key={path.id}
            points={path.points.map(p => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={path.color}
            strokeWidth={path.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Currently Drawing Path */}
        {currentPath && (
          <polyline
            points={currentPath.points.map(p => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={currentPath.color}
            strokeWidth={currentPath.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
          />
        )}

        {/* Tokens (Players & Balls) */}
        {board.tokens.map(token => {
          const isSelected = selectedTokenId === token.id;
          const radius = token.type === 'player' ? 22 : 12;
          
          return (
            <g 
              key={token.id} 
              onPointerDown={(e) => {
                if (activeTool === 'select') {
                  e.stopPropagation();
                  setDraggedTokenId(token.id);
                  setSelectedTokenId(token.id);
                }
              }}
              style={{ cursor: activeTool === 'select' ? 'grab' : 'default' }}
            >
              <defs>
                <radialGradient id={`grad-${token.id}`} cx="40%" cy="40%" r="50%">
                  <stop offset="0%" stopColor="#ffffff33" />
                  <stop offset="100%" stopColor="#00000033" />
                </radialGradient>
              </defs>
              
              {isSelected && (
                <circle 
                  cx={token.x} cy={token.y} r={radius + 8} 
                  fill="none" stroke="white" strokeWidth="2" strokeDasharray="4,2"
                />
              )}

              <circle 
                cx={token.x} cy={token.y} r={radius} 
                fill={token.color} 
                className="transition-transform duration-200"
                filter="drop-shadow(0 4px 6px rgba(0,0,0,0.3))"
              />
              <circle cx={token.x} cy={token.y} r={radius} fill={`url(#grad-${token.id})`} />
              
              {token.type === 'player' && (
                <text 
                  x={token.x} y={token.y + 4} 
                  textAnchor="middle" 
                  className="fill-white text-[10px] font-bold select-none pointer-events-none"
                >
                  P
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Token Context Action - Hidden while dragging */}
      {selectedTokenId && !draggedTokenId && (
        <div 
          className="absolute z-40 bg-white text-slate-900 rounded-lg shadow-xl p-1 flex gap-1 animate-in fade-in zoom-in duration-200"
          style={{
            left: `${(board.tokens.find(t => t.id === selectedTokenId)?.x || 0) * (svgRef.current?.clientWidth || 0) / VIEW_BOX_WIDTH}px`,
            top: `${((board.tokens.find(t => t.id === selectedTokenId)?.y || 0) * (svgRef.current?.clientHeight || 0) / VIEW_BOX_HEIGHT) - 60}px`,
            transform: 'translateX(-50%)'
          }}
        >
          <button 
            onClick={() => deleteToken(selectedTokenId)}
            className="flex items-center gap-2 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-md text-sm font-bold transition-colors"
          >
            <i className="fa-solid fa-trash-can"></i>
            Slett
          </button>
        </div>
      )}
    </div>
  );
};

export default TacticsBoard;
