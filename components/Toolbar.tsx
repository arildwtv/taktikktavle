
import React from 'react';
import { ToolType } from '../types';
import { COLORS } from '../constants';

interface ToolbarProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  activeColor: string;
  setActiveColor: (color: string) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  activeTool, 
  setActiveTool, 
  activeColor, 
  setActiveColor 
}) => {
  const tools: { id: ToolType; icon: string; label: string }[] = [
    { id: 'select', icon: 'fa-arrow-pointer', label: 'Velg & flytt' },
    { id: 'pen', icon: 'fa-pencil', label: 'Tegn strek' },
    { id: 'player', icon: 'fa-circle-user', label: 'Spiller' },
    { id: 'ball', icon: 'fa-volleyball', label: 'Ball' },
  ];

  const colors = [
    { id: 'red', value: COLORS.playerRed },
    { id: 'blue', value: COLORS.playerBlue },
    { id: 'green', value: COLORS.playerGreen },
    { id: 'yellow', value: COLORS.playerYellow },
    { id: 'white', value: COLORS.penWhite },
    { id: 'black', value: COLORS.penBlack },
    { id: 'orange', value: COLORS.ball },
  ];

  return (
    <div className="absolute top-2 sm:top-4 left-1/2 -translate-x-1/2 flex flex-col sm:flex-row items-center gap-2 sm:gap-4 bg-slate-800/95 backdrop-blur-md p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border border-slate-700 shadow-2xl z-30 transition-all">
      <div className="flex gap-1 sm:border-r sm:border-slate-700 sm:pr-3">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            className={`flex flex-col items-center justify-center w-10 h-10 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl transition-all relative ${
              activeTool === tool.id 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
            }`}
            title={tool.label}
          >
            <i className={`fa-solid ${tool.icon} text-sm sm:text-lg`}></i>
            <span className="hidden sm:inline text-[9px] font-bold uppercase mt-1 tracking-wider opacity-70">
              {tool.label.split(' ')[0]}
            </span>
            {activeTool === tool.id && (
              <span className="absolute -bottom-0.5 sm:-bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></span>
            )}
          </button>
        ))}
      </div>

      <div className="flex gap-1.5 sm:gap-2 px-1">
        {colors.map(color => (
          <button
            key={color.id}
            onClick={() => setActiveColor(color.value)}
            className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 transition-transform hover:scale-110 active:scale-95 flex items-center justify-center ${
              activeColor === color.value ? 'border-white ring-2 ring-blue-500/50' : 'border-transparent'
            }`}
            style={{ backgroundColor: color.value }}
          >
            {activeColor === color.value && (
               <i className={`fa-solid fa-check text-[8px] sm:text-[10px] ${color.id === 'white' ? 'text-slate-800' : 'text-white'}`}></i>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Toolbar;
