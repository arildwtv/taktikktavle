
import React, { useRef } from 'react';
import { BoardData } from '../types';

interface SidebarProps {
  boards: BoardData[];
  currentBoardId: string | null;
  onSelectBoard: (id: string) => void;
  onNewBoard: () => void;
  onDeleteBoard: (id: string) => void;
  onRenameBoard: (id: string, name: string) => void;
  onImport: (json: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  boards, 
  currentBoardId, 
  onSelectBoard, 
  onNewBoard, 
  onDeleteBoard, 
  onRenameBoard,
  onImport,
  isOpen,
  onToggle
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        onImport(text);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsText(file);
    }
  };

  const getSportIcon = (type?: string) => {
    switch(type) {
      case 'football': return 'fa-futbol';
      case 'basketball': return 'fa-basketball';
      default: return 'fa-volleyball';
    }
  };

  return (
    <div className={`
      fixed inset-y-0 left-0 z-50 w-72 bg-slate-800 border-r border-slate-700 flex flex-col shrink-0 shadow-2xl transition-transform duration-300 ease-in-out
      lg:relative lg:translate-x-0 lg:shadow-xl
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      <div className="p-6 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <i className="fa-solid fa-chalkboard text-xl text-white"></i>
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">Taktikk-arkiv</h2>
              <p className="text-xs text-slate-400">Dine tegninger</p>
            </div>
          </div>
          <button 
            onClick={onToggle}
            className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <button 
          onClick={onNewBoard}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 mb-6 shadow-lg shadow-blue-600/20 active:scale-95"
        >
          <i className="fa-solid fa-plus"></i>
          Ny tavle
        </button>

        <div className="flex-1 space-y-2 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-600">
          {boards.map(board => (
            <div 
              key={board.id}
              className={`group relative flex items-center p-3 rounded-xl transition-all cursor-pointer ${
                currentBoardId === board.id 
                ? 'bg-slate-700 ring-1 ring-slate-600' 
                : 'hover:bg-slate-700/50'
              }`}
              onClick={() => onSelectBoard(board.id)}
            >
              <div className="mr-3 text-slate-500">
                <i className={`fa-solid ${getSportIcon(board.courtType)}`}></i>
              </div>
              <div className="flex-1 min-w-0 pr-8">
                <input 
                  type="text" 
                  value={board.name}
                  onChange={(e) => onRenameBoard(board.id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-transparent border-none text-sm font-medium focus:ring-0 focus:outline-none w-full text-slate-200"
                />
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">
                  {new Date(board.createdAt).toLocaleDateString()}
                </p>
              </div>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteBoard(board.id);
                }}
                className="absolute right-3 opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-400 transition-all rounded-md hover:bg-red-400/10"
                title="Slett tavle"
              >
                <i className="fa-solid fa-trash-can text-xs"></i>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 border-t border-slate-700 bg-slate-800/50 mt-auto">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept=".json" 
          className="hidden" 
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-2.5 px-4 border border-slate-600 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
        >
          <i className="fa-solid fa-file-import"></i>
          Importer JSON
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
