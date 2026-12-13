// pages/MomentsPlanet/MomentsPlanet.jsx
import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Upload, Trash2, ArrowLeft, Image, Sparkles, Edit2, CheckSquare, Square, X,
  RefreshCw, Loader2,Download,
} from "lucide-react";
import { useMoniAccess } from "../lib/moni-access";
import { foldersApi, filesApi } from "../lib/api";
import GlobalMusicPlayer3 from "../musicplayer/GlobalMusicPlayer3";

// ─── Colour palette cycling for new folders ───────────────
const FOLDER_COLORS = [
  { color: "from-cyan-500 via-blue-600 to-indigo-500",    glow: "rgba(34,211,238,0.35)" },
  { color: "from-purple-600 via-indigo-700 to-pink-500",  glow: "rgba(168,85,247,0.4)"  },
  { color: "from-rose-500 via-pink-600 to-fuchsia-500",   glow: "rgba(244,63,94,0.35)"  },
  { color: "from-amber-500 via-orange-500 to-red-500",    glow: "rgba(245,158,11,0.35)" },
  { color: "from-emerald-500 via-teal-500 to-cyan-500",   glow: "rgba(16,185,129,0.35)" },
];

let colorCursor = 0;
function nextColor() {
  const c = FOLDER_COLORS[colorCursor % FOLDER_COLORS.length];
  colorCursor++;
  return c;
}

export default function MomentsPlanet() {
  const access=useMoniAccess();
  const isAdmin=access.role==="admin";
  // ── Core state ────────────────────────────────────────────
  const [folders, setFolders]               = useState([]);
  const [folderStack, setFolderStack] = useState([]);
  const [currentFiles, setCurrentFiles]     = useState([]);

  // ── UI state ──────────────────────────────────────────────
  const [deleteMode, setDeleteMode]         = useState(false);
  const [selectedFileIds, setSelectedFileIds] = useState([]);
  const [confirmModal, setConfirmModal]     = useState({ isOpen: false, targetId: null, name: "" });

  // ── Loading / error state ─────────────────────────────────
  const [loadingFolders, setLoadingFolders] = useState(true);
  const [loadingFiles, setLoadingFiles]     = useState(false);
  const [uploading, setUploading]           = useState(false);
  const [error, setError]                   = useState(null);

  const [sortBy, setSortBy] = useState("newest");

  const fileInputRef = useRef(null);

  // ── Derive active folder ──────────────────────────────────
  const currentFolderId =
  folderStack.length > 0
    ? folderStack[folderStack.length - 1]
    : null;

const activeFolder =
  folders.find((f) => f.id === currentFolderId) || null;

const folderPath = folderStack
  .map((id) => folders.find((f) => f.id === id))
  .filter(Boolean);


const visibleFolders = folders.filter(
  (f) =>
    String(f.parentId || "") ===
    String(currentFolderId || "")
);

const sortedFolders = [...visibleFolders].sort((a, b) => {
  switch (sortBy) {
    case "oldest":
      return new Date(a.date) - new Date(b.date);

    case "name-asc":
      return a.name.localeCompare(b.name);

    case "name-desc":
      return b.name.localeCompare(a.name);

    case "newest":
    default:
      return new Date(b.date) - new Date(a.date);
  }
});

const sortedFiles = [...currentFiles].sort((a, b) => {
  switch (sortBy) {
    case "name-asc":
      return a.name.localeCompare(b.name);

    case "name-desc":
      return b.name.localeCompare(a.name);

    default:
      return 0;
  }
});

  // ════════════════════════════════════════════════════════
  //  DATA FETCHING
  // ════════════════════════════════════════════════════════

  // Load all folders on mount
  useEffect(() => {
    let cancelled = false;
    setLoadingFolders(true);
    setError(null);

    foldersApi.list()
      .then((data) => {
        if (!cancelled) setFolders(data.map(normalizeFolder));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingFolders(false);
      });

    return () => { cancelled = true; };
  }, []);

  // Load files whenever we enter a folder
  useEffect(() => {
    if (!currentFolderId) {
      setCurrentFiles([]);
      return;
    }

    let cancelled = false;
    setLoadingFiles(true);
    setError(null);

    filesApi.list(currentFolderId)
      .then((data) => {
        if (!cancelled) setCurrentFiles(data.map(normalizeFile));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingFiles(false);
      });

    return () => { cancelled = true; };
  }, [currentFolderId]);

  // ════════════════════════════════════════════════════════
  //  HELPERS — shape API responses to what the UI expects
  // ════════════════════════════════════════════════════════

 function normalizeFolder(f) {
  return {
    id: String(f.id),
    name: f.name,
    color: f.color || FOLDER_COLORS[0].color,
    glow: f.glow || FOLDER_COLORS[0].glow,
    parentId: f.parentId ? String(f.parentId) : null, // ✅ NEW
    fileCount: f.fileCount ?? 0,
    date: f.date
      ? new Date(f.date).toLocaleDateString()
      : "just now",
  };
}

  function normalizeFile(f) {
    return {
      id:   f.id,
      name: f.name,
      size: f.size,
      // If the API already returns a full URL use it; otherwise build it
      url: f.url?.startsWith("http")
  ? f.url
  : filesApi.imageUrl(f.id),
    };
  }

  // ════════════════════════════════════════════════════════
  //  FOLDER ACTIONS
  // ════════════════════════════════════════════════════════

  const createFolder = async () => {
    const name = prompt("Name your cosmic folder:");
    if (!name?.trim()) return;

    const { color, glow } = nextColor();

    try {
    console.log("Creating folder:", {
  name: name.trim(),
  parentId: currentFolderId,
});

const folder = await foldersApi.create(
  name.trim(),
  currentFolderId,
  color,
  glow
);

console.log("Folder created response:", folder);
      // API returns the new folder; merge our colour choice in
      setFolders((prev) => [
        { ...normalizeFolder(folder), color, glow },
        ...prev,
      ]);
    } catch (err) {
      alert(`Failed to create folder: ${err.message}`);
    }
  };

  const changeFolderColor = async (folderId) => {
  const next = nextColor();

  try {
    await foldersApi.update(folderId, {
      color: next.color,
      glow: next.glow,
    });

    setFolders((prev) =>
      prev.map((f) =>
        f.id === folderId
          ? {
              ...f,
              color: next.color,
              glow: next.glow,
            }
          : f
      )
    );
  } catch (err) {
    alert(`Failed to change color: ${err.message}`);
  }
};

  const renameFolder = async (e, folderId) => {
    e.stopPropagation();
    const current = folders.find((f) => f.id === folderId)?.name ?? "";
    const newName = prompt("Enter a new celestial name:", current);
    if (!newName?.trim() || newName.trim() === current) return;

    try {
      await foldersApi.update(folderId, {
  name: newName.trim(),
});
      setFolders((prev) =>
        prev.map((f) => f.id === folderId ? { ...f, name: newName.trim() } : f)
      );
    } catch (err) {
      alert(`Failed to rename: ${err.message}`);
    }
  };

  const triggerFolderDelete = (e, folderId, folderName) => {
    e.stopPropagation();
    setConfirmModal({ isOpen: true, targetId: folderId, name: folderName });
  };

  const confirmFolderDelete = async () => {
    const id = confirmModal.targetId;
    setConfirmModal({ isOpen: false, targetId: null, name: "" });

    try {
      await foldersApi.delete(id);
      setFolders((prev) => prev.filter((f) => f.id !== id));
     if (folderStack.includes(id)) {
  setFolderStack([]);
  setCurrentFiles([]);
}
    } catch (err) {
      alert(`Failed to delete folder: ${err.message}`);
    }
  };

  // ════════════════════════════════════════════════════════
  //  FILE ACTIONS
  // ════════════════════════════════════════════════════════

  const triggerUpload = () => {
    if (!currentFolderId) return;
    fileInputRef.current.click();
  };

const handleFileUpload = async (e) => {
  const files = Array.from(e.target.files);
  e.target.value = "";

  if (!files.length || !currentFolderId) return;

  const invalid = files.find(
    (f) => !["image/png", "image/jpeg", "image/webp"].includes(f.type)
  );

  if (invalid) {
    setError(`"${invalid.name}" is not a JPG, PNG, or WebP image.`);
    return;
  }

  setUploading(true);
  setError(null);

  try {
    const uploaded = await filesApi.upload(currentFolderId, files);

    const safeArray = Array.isArray(uploaded) ? uploaded : [];
    const newFiles = safeArray.map(normalizeFile);

    setCurrentFiles((prev) => [...newFiles, ...prev]);
  } catch (err) {
    setError(`Upload failed: ${err.message}`);
  } finally {
    setUploading(false);
  }
};
  const renameFile = async (e, fileId) => {
    e.stopPropagation();
    const current = currentFiles.find((f) => f.id === fileId)?.name ?? "";
    const newName = prompt("Enter a new celestial name:", current);
    if (!newName?.trim() || newName.trim() === current) return;

    try {
      await filesApi.rename(fileId, newName.trim());
      setCurrentFiles((prev) =>
        prev.map((f) => f.id === fileId ? { ...f, name: newName.trim() } : f)
      );
    } catch (err) {
      alert(`Failed to rename: ${err.message}`);
    }
  };

  const deleteSingleFile = async (e, fileId) => {
    e.stopPropagation();
    try {
      await filesApi.deleteOne(fileId);
      setCurrentFiles((prev) => prev.filter((f) => f.id !== fileId));
      setSelectedFileIds((prev) => prev.filter((id) => id !== fileId));
    } catch (err) {
      alert(`Failed to delete: ${err.message}`);
    }
  };

  const deleteSelectedFiles = async () => {
    if (!selectedFileIds.length || !currentFolderId) return;
    const ids = [...selectedFileIds];

    try {
      await filesApi.deleteBulk(currentFolderId, ids);
      setCurrentFiles((prev) => prev.filter((f) => !ids.includes(f.id)));
      setSelectedFileIds([]);
    } catch (err) {
      alert(`Failed to delete selected: ${err.message}`);
    }
  };

  // ── Selection helpers ─────────────────────────────────────
  const toggleFileSelection = (fileId) => {
    setSelectedFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedFileIds.length === currentFiles.length) {
      setSelectedFileIds([]);
    } else {
      setSelectedFileIds(currentFiles.map((f) => f.id));
    }
  };

  // ── Navigate back to folder list ──────────────────────────
  const exitFolder = useCallback(() => {
  setFolderStack((prev) => prev.slice(0, -1));
  setCurrentFiles([]);
  setSelectedFileIds([]);
  setDeleteMode(false);
}, []);

  // ════════════════════════════════════════════════════════
  //  RENDER
  // ════════════════════════════════════════════════════════

  return (
    <div className="relative min-h-screen w-full bg-[#02000a] text-slate-100 overflow-x-hidden overflow-y-auto font-sans antialiased selection:bg-purple-500/40">
     <GlobalMusicPlayer3 />
      {/* 🌌 Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[45rem] h-[45rem] bg-gradient-to-tr from-purple-900/15 to-indigo-900/0 rounded-full blur-[140px] animate-pulse duration-[10s]" />
        <div className="absolute bottom-1/4 right-1/4 w-[50rem] h-[50rem] bg-gradient-to-br from-pink-900/10 to-blue-900/0 rounded-full blur-[160px] animate-pulse duration-[14s]" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff12_1.5px,transparent_1.5px)] [background-size:32px_32px] opacity-90" />
      </div>

      {/* 🧭 Header */}
      <header className="relative z-20 max-w-6xl mx-auto px-6 pt-6">
        <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 flex flex-col sm:flex-row gap-4 justify-between items-center shadow-[0_0_50px_-12px_rgba(168,85,247,0.2)]">

          <div className="flex items-center gap-4 cursor-pointer group" onClick={exitFolder}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 via-indigo-500 to-pink-500 animate-spin [animation-duration:20s] shadow-[0_0_20px_rgba(168,85,247,0.5)] group-hover:scale-110 transition-transform" />
            <div>
              <h1 className="text-xl font-black tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-purple-400 drop-shadow-sm">
                Moments Planet
              </h1>
              <p className="text-[10px] text-indigo-300/40 font-mono tracking-widest uppercase mt-0.5">
                Universe Memory Core
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">

        <select
  value={sortBy}
  onChange={(e) => setSortBy(e.target.value)}
  className="
    bg-[#0b0818]
    border border-white/10
    text-slate-200
    text-sm
    rounded-xl
    px-3 py-2
    outline-none
    backdrop-blur-md
    appearance-none
    cursor-pointer
  "
>
  <option value="newest" className="bg-[#0b0818] text-slate-200">
    Newest
  </option>

  <option value="oldest" className="bg-[#0b0818] text-slate-200">
    Oldest
  </option>

  <option value="name-asc" className="bg-[#0b0818] text-slate-200">
    A → Z
  </option>

  <option value="name-desc" className="bg-[#0b0818] text-slate-200">
    Z → A
  </option>
</select>

{isAdmin && (
            <button
              onClick={createFolder}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-200 text-sm font-medium transition-all hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]"
            >
              <Plus size={16} /> Create Planet
            </button>
)}

            <button
              onClick={triggerUpload}
              disabled={!currentFolderId || uploading}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                currentFolderId && !uploading
                  ? "bg-indigo-500/20 hover:bg-indigo-500/30 border-indigo-500/40 text-indigo-200 hover:shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                  : "bg-white/5 border-white/5 text-slate-500 cursor-not-allowed"
              }`}
            >
              {uploading
                ? <><Loader2 size={16} className="animate-spin" /> Uploading…</>
                : <><Upload size={16} /> Inject Crystal</>}
            </button>

{isAdmin && (<>
            <div className="h-6 w-px bg-white/10 hidden sm:block mx-1" />

            <button
              onClick={() => { setDeleteMode(!deleteMode); setSelectedFileIds([]); }}
              className={`p-2.5 rounded-xl border transition-all ${
                deleteMode
                  ? "bg-red-500/20 border-red-500/50 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-red-500/30 hover:text-red-400"
              }`}
            >
              <Trash2 size={16} />
            </button>
</>)}
          </div>
        </div>
      </header>

      {/* Hidden file input */}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileUpload}
        multiple
      />

      {/* 🌌 Main */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">

        {/* Global error banner */}
        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)}><X size={14} /></button>
          </div>
        )}

        <AnimatePresence mode="wait">

          {/* ── FOLDER ROOT VIEW ── */}
          {!currentFolderId ? (
            <motion.div
              key="root-system"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              {loadingFolders ? (
                <div className="flex flex-col items-center justify-center py-32 gap-4 text-indigo-300/50">
                  <Loader2 size={32} className="animate-spin" />
                  <p className="text-sm font-mono tracking-widest">Scanning the cosmos…</p>
                </div>
              ) : visibleFolders.length === 0 ? (
                <div className="text-center py-32 rounded-2xl bg-white/[0.01] border border-dashed border-white/10 max-w-md mx-auto">
                  <Sparkles className="mx-auto text-indigo-400/40 mb-3 animate-pulse" size={32} />
                  <h3 className="text-slate-300 font-semibold mb-1">No Planets Yet</h3>
                  <p className="text-xs text-slate-500 px-6">
                    Use "Create Planet" to launch your first cosmic folder into existence.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {sortedFolders.map((folder, index) => (
                    <motion.div
                      key={folder.id}
                      onClick={() =>
  setFolderStack((prev) => [...prev, folder.id])
}
                      whileHover={{ scale: 1.02, translateY: -4 }}
                      animate={{ y: [0, -6, 0] }}
                      transition={{ y: { repeat: Infinity, duration: 4 + index, ease: "easeInOut" } }}
                      className={`relative p-6 rounded-2xl backdrop-blur-md bg-white/[0.02] border ${
                        deleteMode
                          ? "border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.1)]"
                          : "border-white/10"
                      } hover:border-indigo-500/30 cursor-pointer overflow-hidden group transition-all duration-300`}
                    >
                      <div
                        className="absolute -top-16 -right-16 w-36 h-36 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500 pointer-events-none"
                        style={{ background: `radial-gradient(circle, ${folder.glow} 0%, transparent 75%)` }}
                      />

                      <div className="flex items-center gap-5 relative z-10">
                        <div
                          className={`relative w-16 h-16 shrink-0 rounded-full bg-gradient-to-tr ${folder.color}`}
                          style={{ boxShadow: `inset -8px -8px 16px rgba(0,0,0,0.8), 0 0 25px ${folder.glow}` }}
                        >
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-5 border border-white/20 rounded-full rotate-[-12deg]" />
                        </div>

                        <div className="space-y-1 flex-1 min-w-0">
                          <h2 className="text-lg font-bold text-slate-100 truncate group-hover:text-indigo-200 transition-colors">
                            {folder.name}
                          </h2>
                          <p className="text-xs font-mono text-indigo-200/60">
                            {folder.fileCount} Crystal{folder.fileCount !== 1 ? "s" : ""} Arrayed
                          </p>
                          <p className="text-[10px] text-slate-500">Materialized: {folder.date}</p>
                        </div>
                      </div>

{isAdmin && (
                      <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center relative z-10">
                       <button
  onClick={(e) => {
    e.stopPropagation();
    changeFolderColor(folder.id);
  }}
  className="text-xs flex items-center gap-1.5 text-slate-400 hover:text-pink-400 transition-colors bg-white/5 px-2 py-1 rounded-md"
>
  🎨 Color
</button>



                        <button
                          onClick={(e) => renameFolder(e, folder.id)}
                          className="text-xs flex items-center gap-1.5 text-slate-400 hover:text-indigo-400 transition-colors bg-white/5 px-2 py-1 rounded-md"
                        >
                          <Edit2 size={12} /> Rename
                        </button>
                        {isAdmin && deleteMode && (
                          <button
                            onClick={(e) => triggerFolderDelete(e, folder.id, folder.name)}
                            className="text-xs px-2 py-1 rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/30 transition-all"
                          >
                            Collapse System
                          </button>
                        )}
                      </div>
)}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

          ) : (

            /* ── FILE GRID VIEW ── */
            <motion.div
              key="galaxy-system"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.4 }}
            >
              {/* Sub-header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <button
                  onClick={exitFolder}
                  className="flex items-center gap-2 text-sm bg-white/5 border border-white/10 px-4 py-1.5 rounded-xl text-indigo-300 hover:text-white transition-all shadow-md"
                >
                  <ArrowLeft size={16} /> Exit To Cosmic Belt
                </button>

                {currentFiles.length > 0 && (
                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <button
                      onClick={toggleSelectAll}
                      className="flex items-center gap-2 text-xs font-mono bg-white/5 border border-white/5 hover:border-white/20 px-3 py-1.5 rounded-lg text-slate-300 transition-all"
                    >
                      {selectedFileIds.length === currentFiles.length
                        ? <><CheckSquare size={14} className="text-indigo-400" /> Deselect All</>
                        : <><Square size={14} /> Select All</>}
                    </button>

                    {selectedFileIds.length > 0 && (
                      <button
                        onClick={deleteSelectedFiles}
                        className="flex items-center gap-2 text-xs font-mono bg-red-500/20 border border-red-500/30 px-3 py-1.5 rounded-lg text-red-300 hover:bg-red-500/30 transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse"
                      >
                        <Trash2 size={14} /> Dissolve Selected ({selectedFileIds.length})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Content */}
              {loadingFiles ? (
                <div className="flex flex-col items-center justify-center py-32 gap-4 text-indigo-300/50">
                  <Loader2 size={32} className="animate-spin" />
                  <p className="text-sm font-mono tracking-widest">Pulling crystals from orbit…</p>
                </div>
                           ) : (
                <>
                  {/* Nested folders */}
                  {visibleFolders.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                      {sortedFolders.map((folder, index) => (
                        <motion.div
                          key={folder.id}
                          onClick={() =>
                            setFolderStack((prev) => [...prev, folder.id])
                          }
                          whileHover={{ scale: 1.02, translateY: -4 }}
                          animate={{ y: [0, -6, 0] }}
                          transition={{
                            y: {
                              repeat: Infinity,
                              duration: 4 + index,
                              ease: "easeInOut",
                            },
                          }}
                          className="relative p-6 rounded-2xl backdrop-blur-md bg-white/[0.02] border border-white/10 hover:border-indigo-500/30 cursor-pointer overflow-hidden group transition-all duration-300"
                        >
                          <div
                            className="absolute -top-16 -right-16 w-36 h-36 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500 pointer-events-none"
                            style={{
                              background: `radial-gradient(circle, ${folder.glow} 0%, transparent 75%)`,
                            }}
                          />

                          <div className="flex items-center gap-5 relative z-10">
                            <div
                              className={`relative w-16 h-16 shrink-0 rounded-full bg-gradient-to-tr ${folder.color}`}
                              style={{
                                boxShadow: `inset -8px -8px 16px rgba(0,0,0,0.8), 0 0 25px ${folder.glow}`,
                              }}
                            >
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-5 border border-white/20 rounded-full rotate-[-12deg]" />
                            </div>

                            <div className="space-y-1 flex-1 min-w-0">
                              <h2 className="text-lg font-bold text-slate-100 truncate group-hover:text-indigo-200 transition-colors">
                                {folder.name}
                              </h2>

                              <p className="text-xs font-mono text-indigo-200/60">
                                {folder.fileCount} Crystal
                                {folder.fileCount !== 1 ? "s" : ""}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Empty state */}
                  {currentFiles.length === 0 &&
                  visibleFolders.length === 0 ? (
                    <div className="text-center py-24 rounded-2xl bg-white/[0.01] border border-dashed border-white/10 max-w-md mx-auto">
                      <Sparkles
                        className="mx-auto text-indigo-400/40 mb-3 animate-pulse"
                        size={32}
                      />
                      <h3 className="text-slate-300 font-semibold mb-1">
                        Emptiness Detected
                      </h3>

                      <p className="text-xs text-slate-500 px-6">
                        Create a nested planet or upload images.
                      </p>
                    </div>
                  ) : (
                    currentFiles.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {sortedFiles.map((file, idx) => {
                          const isSelected = selectedFileIds.includes(file.id);

                          return (
                            <motion.div
                              key={file.id}
                              animate={{ y: [0, -4, 0] }}
                              transition={{
                                repeat: Infinity,
                                duration: 4 + (idx % 3),
                                ease: "easeInOut",
                              }}
                              onClick={isAdmin ? () => toggleFileSelection(file.id) : undefined}
                              className={`relative p-4 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border ${
                                isSelected
                                  ? "border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.3)] bg-indigo-500/[0.03]"
                                  : deleteMode
                                  ? "border-red-500/30 hover:border-red-500"
                                  : "border-white/10 hover:border-indigo-500/30"
                              } transition-all duration-300 cursor-pointer group`}
                            >
                              <div className="absolute top-3 left-3 z-10">
                                {isSelected ? (
                                  <CheckSquare
                                    size={16}
                                    className="text-indigo-400"
                                  />
                                ) : (
                                  <Square
                                    size={16}
                                    className="text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                  />
                                )}
                              </div>

                              <div className="relative aspect-[4/3] w-full rounded-xl bg-black/50 border border-white/5 overflow-hidden mb-3">
                                <img
                                  src={file.url}
                                  alt={file.name}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  loading="lazy"
                                />

                                <div className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 backdrop-blur-md text-indigo-300 border border-white/5">
                                  <Image size={12} />
                                </div>
                              </div>

                              <div className="space-y-2">
                                <p className="text-sm font-semibold truncate pr-4 text-slate-200">
                                  {file.name}
                                </p>

                                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                                  <span>{file.size}</span>

                                  <div className="flex gap-2 items-center">

                                   <button
  onClick={async (e) => {
    e.stopPropagation();

    try {
      const response = await fetch(file.url);
      const blob = await response.blob();

      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = file.name || "image";

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Download failed:", err);
    }
  }}
  className="
  opacity-100
  sm:opacity-0
  sm:group-hover:opacity-100
  text-cyan-400 hover:text-cyan-300
  transition-opacity
"
>
  <Download size={10} />
</button>
{isAdmin && (
                                    <button
                                      onClick={(e) =>
                                        renameFile(e, file.id)
                                      }
                                      className="
  opacity-100
  sm:opacity-0
  sm:group-hover:opacity-100
  text-indigo-400 hover:text-indigo-300
  transition-opacity
"
                                    >
                                      <Edit2 size={10} />
                                    </button>
)}

                                    {isAdmin && deleteMode && (
                                      <button
                                        onClick={(e) =>
                                          deleteSingleFile(e, file.id)
                                        }
                                        className="text-red-400 hover:text-red-300 font-semibold"
                                      >
                                        Dissolve
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ⚠️ Confirm delete modal */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setConfirmModal({ isOpen: false, targetId: null, name: "" })}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm p-6 rounded-2xl bg-gradient-to-b from-[#16122c] to-[#0b0818] border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.15)] z-10 space-y-4"
            >
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-bold text-red-400 flex items-center gap-2">
                  <RefreshCw className="animate-spin [animation-duration:8s]" size={18} /> Collapse Core System?
                </h3>
                <button
                  onClick={() => setConfirmModal({ isOpen: false, targetId: null, name: "" })}
                  className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Collapsing <span className="text-purple-400 font-bold">"{confirmModal.name}"</span> will
                permanently disintegrate all memory crystal shards inside its orbit loop.
              </p>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setConfirmModal({ isOpen: false, targetId: null, name: "" })}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/5 transition-colors"
                >
                  Abstain Action
                </button>
                <button
                  onClick={confirmFolderDelete}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-md transition-transform active:scale-95"
                >
                  Execute Collapse
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}