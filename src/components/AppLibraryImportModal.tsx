import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  FolderSync, 
  Sparkles, 
  Check, 
  Radio, 
  Layers, 
  FileAudio, 
  Download, 
  Plus, 
  ExternalLink,
  Search,
  Filter,
  CheckCircle2,
  FolderOpen,
  ArrowRight,
  Database
} from 'lucide-react';
import { LoopObject, LoopLibrarySource } from '../types/loop';
import { 
  EXTERNAL_APP_CONNECTORS, 
  CURATED_EXTERNAL_LOOPS, 
  parseAudioFileForImport,
  ExternalAppConnectorInfo 
} from '../data/externalAppLibraries';

interface AppLibraryImportModalProps {
  currentLoops: LoopObject[];
  onImportLoops: (newLoops: LoopObject[]) => void;
  onClose: () => void;
  onFilterBySource?: (source: LoopLibrarySource) => void;
}

export const AppLibraryImportModal: React.FC<AppLibraryImportModalProps> = ({
  currentLoops,
  onImportLoops,
  onClose,
  onFilterBySource
}) => {
  const [activeTab, setActiveTab] = useState<'connectors' | 'batch-upload' | 'json-sync'>('connectors');
  
  // Connectors State
  const [importedSources, setImportedSources] = useState<Record<string, boolean>>(() => {
    // Check if already in currentLoops
    const status: Record<string, boolean> = {};
    EXTERNAL_APP_CONNECTORS.forEach(c => {
      const exists = currentLoops.some(l => l.source === c.source);
      status[c.id] = exists;
    });
    return status;
  });
  const [searchConnector, setSearchConnector] = useState('');
  const [selectedConnector, setSelectedConnector] = useState<ExternalAppConnectorInfo | null>(EXTERNAL_APP_CONNECTORS[0]);

  // Batch Upload State
  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [parsedBatchLoops, setParsedBatchLoops] = useState<LoopObject[]>([]);
  const [forcedSource, setForcedSource] = useState<LoopLibrarySource | 'AUTO'>('AUTO');
  const [customPackName, setCustomPackName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Filter Connectors
  const filteredConnectors = EXTERNAL_APP_CONNECTORS.filter(c => 
    c.appName.toLowerCase().includes(searchConnector.toLowerCase()) ||
    c.description.toLowerCase().includes(searchConnector.toLowerCase()) ||
    (Array.isArray(c.officialTags) && c.officialTags.some(t => typeof t === 'string' && t.toLowerCase().includes(searchConnector.toLowerCase())))
  );

  // Import single connector curated pack
  const handleImportConnectorPack = (connector: ExternalAppConnectorInfo) => {
    const packLoops = CURATED_EXTERNAL_LOOPS[connector.source] || [];
    if (packLoops.length === 0) return;

    // Filter out already imported loops by ID
    const newLoopsToAdd = packLoops.filter(
      nl => !currentLoops.some(cl => cl.id === nl.id)
    );

    if (newLoopsToAdd.length > 0) {
      onImportLoops(newLoopsToAdd);
      setImportedSources(prev => ({ ...prev, [connector.id]: true }));
      showToast(`+${newLoopsToAdd.length} loops de ${connector.appName} importées avec succès !`);
    } else {
      showToast(`Toutes les loops de ${connector.appName} sont déjà dans la bibliothèque.`);
    }
  };

  // Import ALL curated packs at once
  const handleImportAllConnectors = () => {
    const allPacks: LoopObject[] = [];
    Object.entries(CURATED_EXTERNAL_LOOPS).forEach(([_, loopsList]) => {
      loopsList.forEach(l => {
        if (!currentLoops.some(cl => cl.id === l.id)) {
          allPacks.push(l);
        }
      });
    });

    if (allPacks.length > 0) {
      onImportLoops(allPacks);
      const allDone: Record<string, boolean> = {};
      EXTERNAL_APP_CONNECTORS.forEach(c => { allDone[c.id] = true; });
      setImportedSources(allDone);
      showToast(`✨ ${allPacks.length} loops multi-applications ont été synchronisées !`);
    } else {
      showToast(`Toutes les banques d'applications sont déjà synchronisées.`);
    }
  };

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  // Handle Drag & Drop of Audio Files
  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);

    const newFilesArray = Array.from(files);
    setBatchFiles(prev => [...prev, ...newFilesArray]);

    // Parse each file
    const parsed = newFilesArray.map(f => {
      const source = forcedSource === 'AUTO' ? undefined : forcedSource;
      return parseAudioFileForImport(f.name, source, customPackName || undefined);
    });

    setParsedBatchLoops(prev => [...prev, ...parsed]);
    setIsProcessing(false);
  };

  // Quick Demo Simulator Files loader
  const handleLoadDemoFiles = () => {
    const demoNames = [
      'Splice_Vintage_RnB_Rhodes_92_C#m.wav',
      'AppleLoop_Epic_Cinematic_Strings_130_Fm.aiff',
      'FL_Studio_GrossBeat_Drill_808_142_Dm.wav',
      'Loopcloud_Afro_LogDrum_Groove_114_Am.wav',
      'Ableton_TechHouse_Punchy_Kick_126.wav'
    ];

    const parsed = demoNames.map(name => {
      const source = forcedSource === 'AUTO' ? undefined : forcedSource;
      return parseAudioFileForImport(name, source, customPackName || 'Pack Démo Multi-App');
    });

    setParsedBatchLoops(prev => [...prev, ...parsed]);
    showToast(`5 fichiers audio multi-apps analysés et prêts à être importés !`);
  };

  // Finalize Batch Import
  const handleCommitBatchImport = () => {
    if (parsedBatchLoops.length === 0) return;
    onImportLoops(parsedBatchLoops);
    showToast(`✅ ${parsedBatchLoops.length} loops importées avec succès dans votre bibliothèque !`);
    setBatchFiles([]);
    setParsedBatchLoops([]);
  };

  // Export full DB to JSON
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentLoops, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `loopflow_library_export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Fichier JSON de la bibliothèque exporté avec succès.");
  };

  // Import DB from JSON
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            // Filter duplicates
            const unique = parsed.filter((item: LoopObject) => !currentLoops.some(c => c.id === item.id));
            onImportLoops(unique);
            showToast(`${unique.length} loops importées depuis le fichier JSON !`);
          }
        } catch (err) {
          alert("Erreur lors de la lecture du fichier JSON.");
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-emerald-500/20">
              <FolderSync className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  Importateur Universel de Banques & Multi-Applications
                </h3>
                <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  MULTI-DAW HUB
                </span>
              </div>
              <p className="text-xs text-white/40 font-mono">
                Importez et retrouvez instantanément vos loops Splice, Apple Loops, FL Studio, Loopcloud, Ableton, Arcade & NI
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-white/10 bg-[#0A0A0A] flex items-center justify-between">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('connectors')}
              className={`px-4 py-3 text-xs font-mono font-bold border-b-2 flex items-center gap-2 transition-all ${
                activeTab === 'connectors'
                  ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                  : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Connecteurs d'Applications ({EXTERNAL_APP_CONNECTORS.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('batch-upload')}
              className={`px-4 py-3 text-xs font-mono font-bold border-b-2 flex items-center gap-2 transition-all ${
                activeTab === 'batch-upload'
                  ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                  : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Scan de Fichiers & Dossiers</span>
            </button>

            <button
              onClick={() => setActiveTab('json-sync')}
              className={`px-4 py-3 text-xs font-mono font-bold border-b-2 flex items-center gap-2 transition-all ${
                activeTab === 'json-sync'
                  ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                  : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Sauvegarde & Bibliothèque JSON</span>
            </button>
          </div>

          {/* Quick sync all button in header */}
          {activeTab === 'connectors' && (
            <button
              onClick={handleImportAllConnectors}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-black" />
              <span>Tout Synchroniser (30+ loops)</span>
            </button>
          )}
        </div>

        {/* Toast Notification */}
        {successToast && (
          <div className="bg-emerald-500/20 border-b border-emerald-500/40 px-6 py-2 flex items-center justify-between text-xs font-mono text-emerald-300 animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{successToast}</span>
            </div>
            <button onClick={() => setSuccessToast(null)} className="text-emerald-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* TAB 1: CONNECTORS & APP PACKS */}
          {activeTab === 'connectors' && (
            <div className="space-y-6">
              {/* Search & Overview Banner */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#111111] p-4 rounded-xl border border-white/10">
                <div>
                  <h4 className="text-xs uppercase font-mono font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Banques d'Échantillons & Bibliothèques Intégrées</span>
                  </h4>
                  <p className="text-[11px] text-white/50 mt-0.5">
                    Sélectionnez votre application préférée pour importer ses stems et loops avec extraction du Musical DNA.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchConnector}
                    onChange={(e) => setSearchConnector(e.target.value)}
                    placeholder="Filtrer app (Splice, Logic...)"
                    className="w-full bg-black/60 border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-white/40 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Grid of Apps */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {filteredConnectors.map((connector) => {
                  const isImported = importedSources[connector.id];
                  const sampleCount = CURATED_EXTERNAL_LOOPS[connector.source]?.length || 0;
                  const isSelected = selectedConnector?.id === connector.id;

                  return (
                    <div
                      key={connector.id}
                      onClick={() => setSelectedConnector(connector)}
                      className={`p-4 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#151915] border-emerald-500 ring-1 ring-emerald-500/50'
                          : 'bg-[#111111] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div>
                        {/* Top App Header */}
                        <div className="flex items-center justify-between mb-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${connector.badgeColor} ${connector.textColor} ${connector.borderColor}`}>
                            {connector.source}
                          </span>
                          {isImported ? (
                            <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                              <Check className="w-3 h-3" />
                              <span>Actif</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono text-white/40">
                              {sampleCount} loops
                            </span>
                          )}
                        </div>

                        {/* App Title */}
                        <h4 className="text-xs font-bold text-white mb-1">
                          {connector.appName}
                        </h4>

                        <p className="text-[11px] text-white/50 line-clamp-2 leading-relaxed mb-3">
                          {connector.description}
                        </p>

                        {/* Format badges */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {connector.fileFormats.map(fmt => (
                            <span key={fmt} className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-black/50 text-white/60 border border-white/5">
                              {fmt}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Action Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleImportConnectorPack(connector);
                        }}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all ${
                          isImported
                            ? 'bg-white/5 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-sm'
                        }`}
                      >
                        {isImported ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Réimporter ({sampleCount} loops)</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            <span>Importer la Banque</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Selected App Detailed Inspector */}
              {selectedConnector && (
                <div className="bg-[#111111] border border-white/10 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${selectedConnector.badgeColor} ${selectedConnector.textColor} ${selectedConnector.borderColor}`}>
                        {selectedConnector.source}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          Pack Recommandé : {selectedConnector.defaultPackName}
                        </h4>
                        <span className="text-xs text-white/40 font-mono">
                          Formats : {selectedConnector.fileFormats.join(', ')} • Synchronisation Automatique Musical DNA
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleImportConnectorPack(selectedConnector)}
                      className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Ajouter ce Pack ({CURATED_EXTERNAL_LOOPS[selectedConnector.source]?.length || 0} loops)</span>
                    </button>
                  </div>

                  {/* List of loops inside this pack */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {(CURATED_EXTERNAL_LOOPS[selectedConnector.source] || []).map(loop => (
                      <div key={loop.id} className="p-3 rounded-lg bg-black/60 border border-white/5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-emerald-400 mb-1">
                            <span className="font-bold">{loop.role}</span>
                            <span className="text-white/40">{loop.bpm} BPM • {loop.key}{loop.scale === 'minor' ? 'm' : ''}</span>
                          </div>
                          <span className="text-xs font-semibold text-white block truncate">
                            {loop.name}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[9px] font-mono text-white/40 mt-2 pt-1 border-t border-white/5">
                          <span>⚡ Énergie {loop.dna?.energy ?? 5}/10</span>
                          <span className="text-white/60">{loop.instrument}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BATCH FOLDER SCAN & MULTI-FILE DROP */}
          {activeTab === 'batch-upload' && (
            <div className="space-y-6">
              {/* Import Configuration Panel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#111111] p-4 rounded-xl border border-white/10">
                <div>
                  <label className="text-xs font-mono uppercase text-white/50 font-bold block mb-1.5">
                    Application / Source d'Origine :
                  </label>
                  <select
                    value={forcedSource}
                    onChange={(e) => setForcedSource(e.target.value as any)}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                  >
                    <option value="AUTO">✨ Auto-détection intelligente selon nom de fichier</option>
                    <option value="Splice">🎵 Splice Sounds</option>
                    <option value="Apple Loops">🍎 Apple Loops (Logic / GarageBand)</option>
                    <option value="FL Studio">🍊 FL Studio Packs</option>
                    <option value="Loopcloud">🌀 Loopcloud (Loopmasters)</option>
                    <option value="Ableton Live">🎛️ Ableton Live Library</option>
                    <option value="Arcade (Output)">🎹 Arcade by Output</option>
                    <option value="Native Instruments">📻 Native Instruments (Maschine)</option>
                    <option value="Cymatics">🐉 Cymatics Packs</option>
                    <option value="Custom Import">📂 Importation Locale Libre</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase text-white/50 font-bold block mb-1.5">
                    Nom du Pack / Dossier de Destination :
                  </label>
                  <input
                    type="text"
                    value={customPackName}
                    onChange={(e) => setCustomPackName(e.target.value)}
                    placeholder="Ex: Mes Loops Splice Trap 2026, Guitares Logic..."
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              {/* Drag & Drop Multi-file Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFiles(e.dataTransfer.files);
                }}
                className="border-2 border-dashed border-white/15 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-black/40 transition-colors"
                onClick={() => document.getElementById('batch-audio-upload-input')?.click()}
              >
                <input
                  id="batch-audio-upload-input"
                  type="file"
                  multiple
                  accept="audio/*,.wav,.mp3,.aiff,.caf,.flac"
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                />
                <FileAudio className="w-12 h-12 text-emerald-400 mb-3" />
                <h4 className="text-sm font-bold text-white mb-1">
                  Glissez-déposez plusieurs fichiers audio ou un dossier complet
                </h4>
                <p className="text-xs text-white/40 max-w-md mb-3">
                  Formats supportés : WAV, AIFF, CAF (Apple Loops), MP3, FLAC. L'algorithme détectera automatiquement le BPM, la clé et le rôle musical.
                </p>

                {/* Demo Load Helper */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLoadDemoFiles();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-400 text-xs font-mono font-bold border border-emerald-500/30 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Charger 5 Fichiers d'Exemples Multi-DAW</span>
                </button>
              </div>

              {/* Analyzed Batch Queue Table */}
              {parsedBatchLoops.length > 0 && (
                <div className="bg-[#111111] border border-white/10 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400" />
                      <h4 className="text-xs font-bold text-white font-mono uppercase">
                        {parsedBatchLoops.length} Loops Analysées et Prêtes à être Intégrées
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setParsedBatchLoops([])}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 text-xs font-mono"
                      >
                        Effacer la liste
                      </button>
                      <button
                        onClick={handleCommitBatchImport}
                        className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                      >
                        <Plus className="w-4 h-4 text-black" />
                        <span>Ajouter Toutes les Loops ({parsedBatchLoops.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* List of files in queue */}
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {parsedBatchLoops.map((loop, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-black/60 border border-white/5 flex items-center justify-between text-xs font-mono"
                      >
                        <div className="flex items-center gap-3 truncate">
                          <span className="w-6 text-center text-white/30">{idx + 1}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-emerald-400 border border-white/10 shrink-0">
                            {loop.source || 'Custom'}
                          </span>
                          <span className="text-white font-medium truncate">{loop.name}</span>
                        </div>

                        <div className="flex items-center gap-4 text-white/50 shrink-0">
                          <span>{loop.bpm} BPM</span>
                          <span className="text-emerald-400 font-bold">{loop.key}{loop.scale === 'minor' ? 'm' : ''}</span>
                          <span className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-white/80">{loop.role}</span>
                          <span>⚡ {loop.dna?.energy ?? 5}/10</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: BACKUP & JSON SYNC */}
          {activeTab === 'json-sync' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Export Card */}
                <div className="bg-[#111111] border border-white/10 rounded-xl p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/20">
                      <Download className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">
                      Exporter la Bibliothèque Complète (.JSON)
                    </h4>
                    <p className="text-xs text-white/50 leading-relaxed">
                      Sauvegardez l'ensemble de votre base de données de loops ({currentLoops.length} loops), incluant les tags DNA, clés, BPM et sources d'applications.
                    </p>
                  </div>

                  <button
                    onClick={handleExportJSON}
                    className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono flex items-center justify-center gap-2 transition-all shadow-sm"
                  >
                    <Download className="w-4 h-4 text-black" />
                    <span>Télécharger l'Archive JSON ({currentLoops.length} loops)</span>
                  </button>
                </div>

                {/* Import Card */}
                <div className="bg-[#111111] border border-white/10 rounded-xl p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3 border border-cyan-500/20">
                      <Upload className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">
                      Restaurer ou Fusionner une Bibliothèque (.JSON)
                    </h4>
                    <p className="text-xs text-white/50 leading-relaxed">
                      Importez un fichier de bibliothèque JSON partagé par un autre producteur ou une sauvegarde précédente pour enrichir instantanément LoopFlow.
                    </p>
                  </div>

                  <label className="w-full py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-bold font-mono flex items-center justify-center gap-2 border border-white/10 cursor-pointer transition-all">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>Sélectionner le Fichier JSON</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportJSON}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Statistics summary */}
              <div className="bg-black/50 border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-white/60">
                <div>
                  Total dans LoopFlow : <span className="text-emerald-400 font-bold">{currentLoops.length} loops actives</span>
                </div>
                <div className="flex gap-3">
                  {EXTERNAL_APP_CONNECTORS.map(c => {
                    const count = currentLoops.filter(l => l.source === c.source).length;
                    if (count === 0) return null;
                    return (
                      <span key={c.id} className="text-[11px]">
                        {c.source}: <strong className="text-white">{count}</strong>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="text-xs font-mono text-white/40">
            Toutes les loops importées sont instantanément prêtes pour le pitch-shifting et le time-stretching.
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 text-xs font-mono font-semibold"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
