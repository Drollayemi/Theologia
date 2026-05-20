import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Tag, 
  Plus, 
  Trash2, 
  Bookmark, 
  UploadCloud, 
  FileText, 
  Sparkles, 
  Check, 
  Calendar, 
  Users, 
  CornerDownRight, 
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import { motion } from "motion/react";
import { JournalEntry, StudyChain, ImportDoc, Bookmark as BookmarkedPassage } from "../types";

interface RevelationNotebookProps {
  onSendToAssistant: (prompt: string) => void;
  onSearchVerse: (reference: string) => void;
}

export default function RevelationNotebook({
  onSendToAssistant,
  onSearchVerse
}: RevelationNotebookProps) {
  const [activeSubTab, setActiveSubTab] = useState<"journal" | "chains" | "imports" | "bookmarks">("journal");

  // Bookmarks state
  const [bookmarks, setBookmarks] = useState<BookmarkedPassage[]>([]);

  // Journal state
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [journalTitle, setJournalTitle] = useState("");
  const [journalVerse, setJournalVerse] = useState("");
  const [journalTags, setJournalTags] = useState("");
  const [journalValue, setJournalValue] = useState("");
  const [loadingJournal, setLoadingJournal] = useState(false);

  // Chains state
  const [chains, setChains] = useState<StudyChain[]>([]);
  const [chainName, setChainName] = useState("");
  const [chainVerses, setChainVerses] = useState("");
  const [chainNotes, setChainNotes] = useState("");

  // Ingest state
  const [imports, setImports] = useState<ImportDoc[]>([]);
  const [importTitle, setImportTitle] = useState("");
  const [importContent, setImportContent] = useState("");
  const [loadingImport, setLoadingImport] = useState(false);

  useEffect(() => {
    fetchJournals();
    fetchChains();
    fetchImports();
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const res = await fetch("/api/bookmarks");
      const data = await res.json();
      setBookmarks(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBookmark = async (id: string) => {
    if (!confirm("Are you sure you want to remove this bookmark from your cabinet?")) return;
    try {
      const res = await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchBookmarks();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJournals = async () => {
    try {
      const res = await fetch("/api/journal");
      const data = await res.json();
      setJournals(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChains = async () => {
    try {
      const res = await fetch("/api/study-chains");
      const data = await res.json();
      setChains(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchImports = async () => {
    try {
      const res = await fetch("/api/imports");
      const data = await res.json();
      setImports(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalTitle.trim() || !journalValue.trim()) return;
    setLoadingJournal(true);
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: journalTitle,
          verseReference: journalVerse,
          themeTags: journalTags.split(",").map(t => t.trim()).filter(Boolean),
          content: journalValue
        })
      });
      if (res.ok) {
        setJournalTitle("");
        setJournalVerse("");
        setJournalTags("");
        setJournalValue("");
        fetchJournals();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingJournal(false);
    }
  };

  const handleDeleteJournal = async (id: string) => {
    if (!confirm("Are you sure you want to delete this journal entry?")) return;
    try {
      const res = await fetch(`/api/journal/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchJournals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateChain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chainName.trim() || !chainVerses.trim()) return;
    try {
      const res = await fetch("/api/study-chains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: chainName,
          verses: chainVerses.split(",").map(v => v.trim()).filter(Boolean),
          notes: chainNotes
        })
      });
      if (res.ok) {
        setChainName("");
        setChainVerses("");
        setChainNotes("");
        fetchChains();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleIngestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importTitle.trim() || !importContent.trim()) return;
    setLoadingImport(true);
    try {
      const res = await fetch("/api/imports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: importTitle,
          originalName: "user-handout.txt",
          content: importContent
        })
      });
      if (res.ok) {
        setImportTitle("");
        setImportContent("");
        fetchImports();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingImport(false);
    }
  };

  return (
    <div id="revelation-notebook-panel" className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar Sub Tab Controls */}
      <div className="lg:col-span-1 bg-[#0d0d0d] border border-white/10 rounded-xl p-4 space-y-4 h-fit shadow-md">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 pb-2 border-b border-white/5 flex items-center gap-1.5 font-serif">
            <BookOpen className="w-4 h-4 text-amber-500" />
            My Study Cabinet
          </h3>
          <p className="text-[10px] text-gray-500 mt-1.5 leading-relaxed">
            Store personal revelations, catalog chronological scriptures chains, or ingest custom third-party theology journals for search integration.
          </p>
        </div>

        <div className="space-y-1">
          <button
            onClick={() => setActiveSubTab("journal")}
            className={`w-full text-left p-2.5 rounded-lg text-xs font-sans font-semibold border flex items-center gap-2 transition cursor-pointer ${
              activeSubTab === "journal"
                ? "bg-white/5 border-white/10 text-amber-500"
                : "bg-[#0a0a0a] border-transparent text-gray-300 hover:bg-white/5"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0 text-amber-500/80" />
            Revelation Journal
          </button>
          <button
            onClick={() => setActiveSubTab("chains")}
            className={`w-full text-left p-2.5 rounded-lg text-xs font-sans font-semibold border flex items-center gap-2 transition cursor-pointer ${
              activeSubTab === "chains"
                ? "bg-white/5 border-white/10 text-amber-500"
                : "bg-[#0a0a0a] border-transparent text-gray-300 hover:bg-white/5"
            }`}
          >
            <Plus className="w-3.5 h-3.5 shrink-0 text-amber-500/80" />
            Study Chains
          </button>
          <button
            onClick={() => setActiveSubTab("imports")}
            className={`w-full text-left p-2.5 rounded-lg text-xs font-sans font-semibold border flex items-center gap-2 transition cursor-pointer ${
              activeSubTab === "imports"
                ? "bg-white/5 border-white/10 text-amber-500"
                : "bg-[#0a0a0a] border-transparent text-gray-300 hover:bg-white/5"
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5 shrink-0 text-amber-500/80" />
            Ingest Files
          </button>
          <button
            onClick={() => setActiveSubTab("bookmarks")}
            className={`w-full text-left p-2.5 rounded-lg text-xs font-sans font-semibold border flex items-center gap-2 transition cursor-pointer ${
              activeSubTab === "bookmarks"
                ? "bg-white/5 border-white/10 text-amber-500"
                : "bg-[#0a0a0a] border-transparent text-gray-300 hover:bg-white/5"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0 text-amber-500" />
            Bookmarked Passages
          </button>
        </div>
      </div>

      {/* Main Study Workspace Area */}
      <div className="lg:col-span-3 bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-xl space-y-6">
        {/* 1. REVELATION JOURNAL MODULE */}
        {activeSubTab === "journal" && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-3 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-serif text-gray-200 font-bold">The Theological Journal</h2>
                <p className="text-xs text-gray-400 font-sans">Draft scriptural insights, personal teachings, and covenantal revelations.</p>
              </div>
            </div>

            {/* Creation Form */}
            <form onSubmit={handleCreateJournal} className="bg-[#0a0a0a] p-4 border border-white/10 rounded-xl space-y-3">
              <span className="text-[10px] font-bold text-amber-505 uppercase tracking-widest block font-mono">Create Journal Entry</span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-1 space-y-1">
                  <label className="text-[10px] uppercase tracking-wider text-gray-400 font-bold font-mono">Verse anchor</label>
                  <input
                    type="text"
                    value={journalVerse}
                    onChange={(e) => setJournalVerse(e.target.value)}
                    placeholder="e.g. John 1:1"
                    className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-1.5 text-xs text-gray-200 font-mono focus:outline-none transition-colors"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] uppercase tracking-wider text-gray-400 font-bold font-mono">Theme / Title</label>
                  <input
                    type="text"
                    value={journalTitle}
                    onChange={(e) => setJournalTitle(e.target.value)}
                    placeholder="e.g. The Logos and Ancient Jewish Hermeneutics"
                    className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-1.5 text-xs text-gray-200 focus:outline-none transition-colors"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-gray-400 font-bold font-mono">Theme tags (commas split)</label>
                <input
                  type="text"
                  value={journalTags}
                  onChange={(e) => setJournalTags(e.target.value)}
                  placeholder="e.g. Covenant, Faith, Justification"
                  className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-1.5 text-xs text-gray-200 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-gray-400 font-bold font-mono">Journal body content</label>
                <textarea
                  rows={4}
                  value={journalValue}
                  onChange={(e) => setJournalValue(e.target.value)}
                  placeholder="Deep writeout here..."
                  className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-2 text-xs text-gray-200 leading-normal focus:outline-none transition-colors"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loadingJournal}
                className="bg-amber-600/20 border border-amber-600/50 hover:bg-amber-600/30 text-amber-500 font-bold text-xs px-5 py-2 rounded-lg cursor-pointer transition-all active:scale-95"
              >
                {loadingJournal ? "Recording..." : "Record Inscription"}
              </button>
            </form>

            {/* List entries */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">My Recorded Observations</h4>
              <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                {journals.map(j => (
                  <div key={j.id} className="bg-[#0a0a0a] p-4 border border-white/10 rounded-xl relative hover:border-amber-600/25 transition select-text">
                    <button
                      onClick={() => handleDeleteJournal(j.id)}
                      className="absolute right-3 top-3 text-gray-550 hover:text-red-400 p-1 rounded-md cursor-pointer transition-colors"
                      title="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(j.createdAt).toLocaleDateString()}
                      </span>
                      {j.verseReference && (
                        <span 
                          onClick={() => onSearchVerse(j.verseReference || "")}
                          className="text-[10px] bg-amber-65x/10 border border-amber-500/20 text-amber-500 rounded py-0.5 px-2 font-mono font-semibold cursor-pointer select-none"
                        >
                          Anchor: {j.verseReference}
                        </span>
                      )}
                    </div>

                    <h5 className="text-sm font-bold text-gray-150">{j.title}</h5>
                    <p className="text-xs text-gray-305 leading-relaxed font-sans font-light mt-1.5 whitespace-pre-wrap">{j.content}</p>

                    {j.themeTags && j.themeTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {j.themeTags.map((tag, idx) => (
                          <span key={idx} className="bg-white/5 text-gray-405 hover:text-amber-500 border border-white/10 text-[9px] py-0.5 px-2 rounded flex items-center gap-1 cursor-pointer select-none">
                            <Tag className="w-2.5 h-2.5 text-amber-505" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {journals.length === 0 && (
                  <div className="text-xs text-gray-500 p-4 border border-dashed border-white/10 rounded-xl bg-[#0a0a0a]/50 text-center italic font-mono">
                    Your Revelation Journal is currently blank. Record your first insight using the draft engine above.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. CHRONOLOGICAL SCRIPTURE STUDY CHAINS */}
        {activeSubTab === "chains" && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-lg font-serif text-gray-200 font-bold">Scripture Study Chains</h2>
              <p className="text-xs text-gray-400 font-sans">Build sequential scriptural lists bridging Old Testament prophecies to New Covenant culminations.</p>
            </div>

            {/* Create Chain */}
            <form onSubmit={handleCreateChain} className="bg-[#0a0a0a] p-4 border border-white/10 rounded-xl space-y-3">
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest block font-mono">Formulate New Study Chain</span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-1 space-y-1">
                  <label className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Chain System Name</label>
                  <input
                    type="text"
                    value={chainName}
                    onChange={(e) => setChainName(e.target.value)}
                    placeholder="e.g. Messianic Typology in Passover"
                    className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-1.5 text-xs text-gray-200 focus:outline-none transition-colors"
                    required
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Chain scriptures list (comma split)</label>
                  <input
                    type="text"
                    value={chainVerses}
                    onChange={(e) => setChainVerses(e.target.value)}
                    placeholder="e.g. Genesis 22:8, Exodus 12:13, Isaiah 53:7, John 1:29"
                    className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-1.5 text-xs text-gray-200 font-mono focus:outline-none transition-colors"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Theological transition notes</label>
                <textarea
                  rows={2}
                  value={chainNotes}
                  onChange={(e) => setChainNotes(e.target.value)}
                  placeholder="Record how these scriptures relate covenantally..."
                  className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-1.5 text-xs text-gray-200 focus:outline-none transition-colors"
                />
              </div>
              <button
                type="submit"
                className="bg-amber-600/20 border border-amber-600/50 hover:bg-amber-600/30 text-amber-500 font-bold text-xs px-5 py-2 rounded-lg cursor-pointer transition-all active:scale-95"
              >
                Forge Study Chain
              </button>
            </form>

            {/* List Chains */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">My Systematic Study Chains</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1">
                {chains.map(c => (
                  <div key={c.id} className="bg-[#0a0a0a] p-4 border border-white/10 rounded-xl space-y-3 shadow-inner select-text">
                    <div className="flex justify-between items-start border-b border-white/5 pb-2">
                      <span className="text-xs font-serif font-bold text-gray-200">{c.name}</span>
                      <span className="text-[10px] text-amber-500 bg-amber-500/10 rounded px-2 py-0.5 border border-amber-500/20 font-mono">
                        {c.verses.length} Link nodes
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] uppercase text-gray-500 font-mono block">Sequential Scriptures:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {c.verses.map((v, vIdx) => (
                          <span 
                            key={vIdx}
                            onClick={() => onSearchVerse(v)}
                            className="bg-[#0d0d0d] hover:bg-white/5 hover:border-amber-600/30 text-xs font-mono text-amber-500 border border-white/10 py-1 px-2.5 rounded cursor-pointer select-none transition-all"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>

                    {c.notes && (
                      <div className="pt-2 border-t border-white/5 text-xs text-gray-400 leading-relaxed font-sans">
                        <span className="font-semibold text-gray-500 uppercase block text-[9px] font-mono">Transition notes:</span>
                        <p className="italic mt-0.5">{c.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
                {chains.length === 0 && (
                  <div className="col-span-2 text-xs text-gray-500 p-4 border border-dashed border-white/10 rounded-xl bg-[#0a0a0a]/50 text-center italic font-mono">
                    Chain list currently empty. Add your first theological chain parameters above.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. INGEST MANUSCRIPTS PORTAL */}
        {activeSubTab === "imports" && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-lg font-serif text-gray-200 font-bold">Sermon Transcript & Ingestion Desk</h2>
              <p className="text-xs text-gray-400 font-sans">Import personal outlines, textual sermon transcripts, or handouts. Our engine indexes the files, allowing you to synthesize them together with classical commentaries.</p>
            </div>

            {/* Creation Form */}
            <form onSubmit={handleIngestSubmit} className="bg-[#0a0a0a] p-4 border border-white/10 rounded-xl space-y-3">
              <span className="text-[10px] font-bold text-amber-555 uppercase tracking-widest block font-mono">Upload / Record Textual Document</span>
              
              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Document Title / Author Source</label>
                <input
                  type="text"
                  value={importTitle}
                  onChange={(e) => setImportTitle(e.target.value)}
                  placeholder="e.g. My Sermon Notes on Galatians 3 - Pastor Ylayemi"
                  className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-1.5 text-xs text-gray-200 focus:outline-none transition-colors"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Manuscript text content (raw text / OCR layout)</label>
                <textarea
                  rows={6}
                  value={importContent}
                  onChange={(e) => setImportContent(e.target.value)}
                  placeholder="Paste manual sermon documents, research summaries, or study essays here..."
                  className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded p-2 text-xs text-gray-200 leading-normal focus:outline-none transition-colors"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loadingImport}
                className="bg-amber-600/20 border border-amber-600/50 hover:bg-amber-600/30 text-amber-500 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-all active:scale-95"
              >
                {loadingImport ? "Ingesting..." : "Ingest Document Outline"}
              </button>
            </form>

            {/* List Collections */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Successfully Ingested Documents Corpus</h4>
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {imports.map(item => (
                  <div key={item.id} className="bg-[#0a0a0a] p-4 border border-white/10 rounded-xl relative select-text hover:border-amber-600/25 transition">
                    <div className="flex items-center gap-1.5 mb-1.5 text-[10px] text-gray-500 font-mono">
                      <FileText className="w-3.5 h-3.5 text-amber-500" />
                      Indexed: {new Date(item.indexedAt).toLocaleDateString()}
                    </div>
                    <h5 className="text-sm font-bold text-gray-200">{item.title}</h5>
                    <p className="text-xs text-gray-400 mt-1 pl-3 border-l-2 border-amber-500/20 italic font-sans font-light">
                      "{item.content.slice(0, 310)}..."
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button 
                        onClick={() => onSendToAssistant(`Synthesise a comparative analysis comparing my uploaded study document: "${item.title}" with classic Matthew Henry or John Gill commentaries on key New Covenant scriptures. Document contents: ${item.content}`)}
                        className="flex items-center gap-1.5 bg-[#0d0d0d] hover:bg-white/5 border border-white/10 text-[10px] text-gray-300 py-1.5 px-3 rounded cursor-pointer transition-all"
                      >
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        Compare Ingest Document via AI Advisor
                      </button>
                    </div>
                  </div>
                ))}
                {imports.length === 0 && (
                  <div className="text-xs text-gray-500 p-4 border border-dashed border-white/10 rounded-xl bg-[#0a0a0a]/50 text-center italic font-mono">
                    Document corpus empty. Ingest studies to begin local associations.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. BOOKMARKED PASSAGES */}
        {activeSubTab === "bookmarks" && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-lg font-serif text-gray-200 font-bold">Saved Scripture Passages</h2>
              <p className="text-xs text-gray-400 font-sans">Quickly retrieve important scriptures bookmarked directly from the active study workspace and parallel streams.</p>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 font-mono">
                <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                Cabinet Inventory ({bookmarks.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[450px] overflow-y-auto pr-1">
                {bookmarks.map(b => (
                  <div key={b.id} className="bg-[#0a0a0a] p-4 border border-white/10 rounded-xl relative hover:border-amber-600/25 transition select-text flex flex-col justify-between">
                    <div>
                      <button
                        onClick={() => handleDeleteBookmark(b.id)}
                        className="absolute right-3 top-3 text-gray-550 hover:text-red-400 p-1 rounded-md cursor-pointer transition-colors"
                        title="Remove Bookmark"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center gap-2 mb-2">
                        <span 
                          onClick={() => onSearchVerse(b.reference)}
                          className="text-xs font-serif font-bold text-amber-500 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 rounded py-0.5 px-2 cursor-pointer transition select-none"
                        >
                          {b.reference}
                        </span>
                        <span className="text-[9px] text-gray-500 font-mono">
                          Saved: {new Date(b.bookmarkedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="text-xs text-gray-200 leading-relaxed font-sans mt-2 italic border-l-2 border-amber-500/20 pl-3">
                        "{b.translationText}"
                      </div>

                      {b.theologySummary && (
                        <div className="mt-3 bg-[#0d0d0d] p-2 border border-white/5 rounded text-[11px] text-gray-400 font-sans">
                          <span className="font-semibold text-gray-500 text-[10px] uppercase font-mono block mb-0.5">Theological Core:</span>
                          {b.theologySummary}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-2 border-t border-white/5 flex gap-2">
                      <button 
                        onClick={() => onSearchVerse(b.reference)}
                        className="text-[10px] bg-amber-600/15 border border-amber-600/30 text-amber-400 hover:bg-amber-600/25 font-semibold px-2.5 py-1 rounded cursor-pointer transition"
                      >
                        Load in Workspace
                      </button>
                      <button
                        onClick={() => onSendToAssistant(`Provide a deep theological breakdown for bookmarked scripture ${b.reference} concentrating on covenant transition and original languages.`)}
                        className="text-[10px] bg-white/5 border border-white/10 text-gray-305 hover:bg-white/10 px-2.5 py-1 rounded cursor-pointer transition"
                      >
                        Explain via AI
                      </button>
                    </div>
                  </div>
                ))}

                {bookmarks.length === 0 && (
                  <div className="col-span-2 text-xs text-gray-500 p-6 border border-dashed border-white/10 rounded-xl bg-[#0a0a0a]/50 text-center italic font-mono space-y-2">
                    <p>Your Bookmarks Cabinet is currently empty.</p>
                    <p className="text-[10px] text-gray-600 not-italic">Go to the Scripture parallel Workspace, find any verse text, and click the bookmark action to preserve it for quick study sessions.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
