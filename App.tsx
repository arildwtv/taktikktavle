
import React, { useState, useEffect, useCallback } from 'react';
import { BoardData, AppState, Token, Path, CourtType } from './types';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import TacticsBoard from './components/TacticsBoard';
import { COLORS } from './constants';

const LOCAL_STORAGE_KEY = 'handball_tactics_app_data';

type ModalType = 'newBoard' | 'confirmClearPaths' | 'confirmClearTokens' | 'confirmDeleteBoard' | 'error';

interface ModalState {
  type: ModalType;
  data?: any;
  message?: string;
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        parsed.boards = parsed.boards.map((b: any) => ({
          ...b,
          courtType: b.courtType || 'handball'
        }));
        return parsed;
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    const initialBoard: BoardData = {
      id: crypto.randomUUID(),
      name: 'Min første taktikk',
      courtType: 'handball',
      paths: [],
      tokens: [],
      createdAt: Date.now(),
    };
    return {
      boards: [initialBoard],
      currentBoardId: initialBoard.id,
    };
  });

  const [activeTool, setActiveTool] = useState<'select' | 'pen' | 'player' | 'ball'>('select');
  const [activeColor, setActiveColor] = useState<string>(COLORS.playerRed);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [modal, setModal] = useState<ModalState | null>(null);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const currentBoard = state.boards.find(b => b.id === state.currentBoardId) || null;

  const updateBoard = useCallback((updatedBoard: BoardData) => {
    setState(prev => ({
      ...prev,
      boards: prev.boards.map(b => b.id === updatedBoard.id ? updatedBoard : b),
    }));
  }, []);

  const createNewBoard = (name: string, type: CourtType) => {
    const newBoard: BoardData = {
      id: crypto.randomUUID(),
      name: name || `Ny ${type}-tavle`,
      courtType: type,
      paths: [],
      tokens: [],
      createdAt: Date.now(),
    };
    setState(prev => ({
      boards: [...prev.boards, newBoard],
      currentBoardId: newBoard.id,
    }));
    setModal(null);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const deleteBoard = (id: string) => {
    if (state.boards.length <= 1) {
      setModal({ type: 'error', message: "Du må ha minst én tavle." });
      return;
    }
    setState(prev => {
      const filtered = prev.boards.filter(b => b.id !== id);
      return {
        boards: filtered,
        currentBoardId: prev.currentBoardId === id ? filtered[0].id : prev.currentBoardId,
      };
    });
    setModal(null);
  };

  const renameBoard = (id: string, newName: string) => {
    setState(prev => ({
      ...prev,
      boards: prev.boards.map(b => b.id === id ? { ...b, name: newName } : b),
    }));
  };

  const importBoard = (jsonString: string) => {
    try {
      const imported: BoardData = JSON.parse(jsonString);
      if (!imported.id || !Array.isArray(imported.paths) || !Array.isArray(imported.tokens)) {
        throw new Error("Invalid format");
      }
      const newImport = { ...imported, id: crypto.randomUUID(), createdAt: Date.now() };
      setState(prev => ({
        boards: [...prev.boards, newImport],
        currentBoardId: newImport.id,
      }));
      if (window.innerWidth < 1024) setIsSidebarOpen(false);
    } catch (e) {
      setModal({ type: 'error', message: "Kunne ikke importere filen. Sjekk at JSON-formatet er riktig." });
    }
  };

  const exportBoard = (board: BoardData) => {
    const dataStr = JSON.stringify(board, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `${board.name.replace(/\s+/g, '_')}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="flex h-screen bg-slate-900 overflow-hidden font-sans text-slate-100 relative">
      
      {/* Modals Container */}
      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-800 w-full max-w-md rounded-3xl border border-slate-700 shadow-2xl overflow-hidden p-8 scale-in-center">
            
            {/* New Board Modal UI */}
            {modal.type === 'newBoard' && (
              <>
                <h2 className="text-2xl font-black mb-6 text-center text-white tracking-tight">Velg banetype</h2>
                <div className="grid grid-cols-1 gap-3 mb-8">
                  {[
                    { type: 'handball', icon: 'fa-volleyball', color: 'bg-blue-600', label: 'Håndball', desc: 'Målfelt og 7m-linje' },
                    { type: 'football', icon: 'fa-futbol', color: 'bg-emerald-600', label: 'Fotball', desc: 'Full bane med 16m' },
                    { type: 'basketball', icon: 'fa-basketball', color: 'bg-orange-600', label: 'Basketball', desc: 'Parkett og 3-poenger' }
                  ].map(sport => (
                    <button 
                      key={sport.type}
                      onClick={() => createNewBoard(`${sport.label}-taktikk`, sport.type as CourtType)}
                      className="group flex items-center gap-4 p-4 bg-slate-700/40 hover:bg-slate-700 border border-transparent hover:border-slate-500 rounded-2xl transition-all text-left"
                    >
                      <div className={`w-14 h-14 ${sport.color} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                        <i className={`fa-solid ${sport.icon} text-2xl text-white`}></i>
                      </div>
                      <div>
                        <div className="font-bold text-lg">{sport.label}</div>
                        <div className="text-xs text-slate-400">{sport.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Confirm Actions */}
            {(modal.type === 'confirmClearPaths' || modal.type === 'confirmClearTokens' || modal.type === 'confirmDeleteBoard') && (
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fa-solid fa-triangle-exclamation text-2xl"></i>
                </div>
                <h2 className="text-xl font-bold mb-2">Er du sikker?</h2>
                <p className="text-slate-400 text-sm mb-8">
                  {modal.type === 'confirmClearPaths' && "Dette vil slette alle tegnede streker på tavlen."}
                  {modal.type === 'confirmClearTokens' && "Dette vil fjerne alle spillere og baller fra tavlen."}
                  {modal.type === 'confirmDeleteBoard' && "Dette vil slette hele tavlen permanent."}
                </p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setModal(null)}
                    className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold transition-colors"
                  >
                    Avbryt
                  </button>
                  <button 
                    onClick={() => {
                      if (modal.type === 'confirmClearPaths' && currentBoard) updateBoard({ ...currentBoard, paths: [] });
                      if (modal.type === 'confirmClearTokens' && currentBoard) updateBoard({ ...currentBoard, tokens: [] });
                      if (modal.type === 'confirmDeleteBoard') deleteBoard(modal.data);
                      setModal(null);
                    }}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-bold transition-colors shadow-lg shadow-red-600/20"
                  >
                    Bekreft
                  </button>
                </div>
              </div>
            )}

            {/* Error Message Modal */}
            {modal.type === 'error' && (
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-500/20 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fa-solid fa-circle-info text-2xl"></i>
                </div>
                <h2 className="text-xl font-bold mb-2">Varsel</h2>
                <p className="text-slate-400 text-sm mb-8">{modal.message}</p>
                <button 
                  onClick={() => setModal(null)}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-colors"
                >
                  Lukk
                </button>
              </div>
            )}

            {modal.type === 'newBoard' && (
              <button 
                onClick={() => setModal(null)}
                className="w-full py-2 text-slate-500 hover:text-white transition-colors text-sm mt-2"
              >
                Lukk
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar 
        boards={state.boards}
        currentBoardId={state.currentBoardId}
        onSelectBoard={(id) => {
          setState(prev => ({ ...prev, currentBoardId: id }));
          if (window.innerWidth < 1024) setIsSidebarOpen(false);
        }}
        onNewBoard={() => setModal({ type: 'newBoard' })}
        onDeleteBoard={(id) => setModal({ type: 'confirmDeleteBoard', data: id })}
        onRenameBoard={renameBoard}
        onImport={importBoard}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />
      
      <main className="flex-1 flex flex-col relative overflow-hidden w-full">
        <header className="bg-slate-800 border-b border-slate-700 p-4 flex justify-between items-center shrink-0 shadow-md z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
            >
              <i className="fa-solid fa-bars text-xl"></i>
            </button>
            <div className="hidden lg:flex items-center gap-3">
              <i className={`fa-solid ${
                currentBoard?.courtType === 'football' ? 'fa-futbol' : 
                currentBoard?.courtType === 'basketball' ? 'fa-basketball' : 'fa-person-running'
              } text-blue-400 text-2xl`}></i>
              <h1 className="text-xl font-bold tracking-tight truncate max-w-[150px] xl:max-w-none">
                {currentBoard?.name || 'Velg en tavle'}
              </h1>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setModal({ type: 'confirmClearPaths' })}
              className="px-3 py-1.5 bg-slate-700/50 hover:bg-slate-600 rounded text-sm transition-colors flex items-center gap-2 text-slate-300"
              title="Tøm alle streker"
            >
              <i className="fa-solid fa-eraser"></i>
              <span className="hidden sm:inline">Tøm streker</span>
            </button>
            <button 
              onClick={() => setModal({ type: 'confirmClearTokens' })}
              className="px-3 py-1.5 bg-slate-700/50 hover:bg-slate-600 rounded text-sm transition-colors flex items-center gap-2 text-slate-300"
              title="Tøm alle brikker"
            >
              <i className="fa-solid fa-user-slash"></i>
              <span className="hidden sm:inline">Tøm brikker</span>
            </button>
            <div className="w-px bg-slate-700 mx-1 hidden sm:block"></div>
            <button 
              onClick={() => currentBoard && exportBoard(currentBoard)}
              className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded text-sm transition-colors flex items-center gap-2"
              title="Eksporter som JSON"
            >
              <i className="fa-solid fa-download"></i>
              <span className="hidden sm:inline">Eksporter</span>
            </button>
          </div>
        </header>

        <div className="flex-1 relative bg-slate-900 p-2 sm:p-4 flex flex-col items-center justify-center overflow-hidden">
          <Toolbar 
            activeTool={activeTool} 
            setActiveTool={setActiveTool} 
            activeColor={activeColor} 
            setActiveColor={setActiveColor}
          />
          
          <div className={`w-full max-w-5xl aspect-[2/1] rounded-2xl shadow-2xl relative overflow-hidden border-2 sm:border-4 border-emerald-900/50 ${
            currentBoard?.courtType === 'basketball' ? 'bg-orange-950/40' : 'bg-emerald-700'
          }`}>
            {currentBoard ? (
              <TacticsBoard 
                board={currentBoard}
                onUpdate={updateBoard}
                activeTool={activeTool}
                activeColor={activeColor}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-emerald-200/50 text-center px-4">
                Velg eller opprett en tavle for å starte
              </div>
            )}
          </div>
        </div>

        <footer className="bg-slate-800 p-2 text-center text-[10px] sm:text-xs text-slate-400 shrink-0 border-t border-slate-700">
          SportsTaktikk Pro — Skapt for fremtidens spillere
        </footer>
      </main>
    </div>
  );
};

export default App;
