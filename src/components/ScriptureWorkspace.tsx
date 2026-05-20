import React, { useState } from "react";
import { 
  Book, 
  Search, 
  Sparkles, 
  BookOpen, 
  Languages, 
  Network, 
  HelpCircle, 
  Clock, 
  Users, 
  Scale, 
  ArrowRight,
  ShieldAlert,
  Bookmark,
  Check
} from "lucide-react";
import { motion } from "motion/react";
import { CuratedVerse, WordAnalysis } from "../types";

interface ScriptureWorkspaceProps {
  activeVerse: CuratedVerse | null;
  isLoading: boolean;
  apiError: string | null;
  onSearchVerse: (reference: string) => void;
  onSendToAssistant: (prompt: string) => void;
  searchResults?: {
    query: string;
    localMatches: CuratedVerse[];
    scholarlySynthesis: string;
    anchoringCovenants: string[];
  } | null;
  onClearSearchResults?: () => void;
  onOpenComparisonMode?: () => void;
}

export default function ScriptureWorkspace({
  activeVerse,
  isLoading,
  apiError,
  onSearchVerse,
  onSendToAssistant,
  searchResults,
  onClearSearchResults,
  onOpenComparisonMode
}: ScriptureWorkspaceProps) {
  const [searchInput, setSearchInput] = useState("");
  const [selectedWord, setSelectedWord] = useState<WordAnalysis | null>(null);
  
  // Bookmarking state
  const [bookmarking, setBookmarking] = useState(false);
  const [bookmarkSuccess, setBookmarkSuccess] = useState(false);
  const [bookmarkError, setBookmarkError] = useState<string | null>(null);

  const handleBookmarkVerse = async () => {
    if (!activeVerse) return;
    setBookmarking(true);
    setBookmarkError(null);
    setBookmarkSuccess(false);

    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: activeVerse.reference,
          book: activeVerse.book,
          translationText: activeVerse.translations.ESV || activeVerse.translations.KJV || activeVerse.translations.NASB,
          theologySummary: activeVerse.theologicalCore
        })
      });

      if (res.ok) {
        setBookmarkSuccess(true);
        setTimeout(() => setBookmarkSuccess(false), 3000);
      } else {
        const data = await res.json();
        setBookmarkError(data.error || "Failed");
        setTimeout(() => setBookmarkError(null), 3000);
      }
    } catch (err) {
      console.error(err);
      setBookmarkError("Network Error");
      setTimeout(() => setBookmarkError(null), 3000);
    } finally {
      setBookmarking(false);
    }
  };
  const [activeCommentaryTab, setActiveCommentaryTab] = useState<string>("Matthew Henry Commentary");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchVerse(searchInput.trim());
    }
  };

  const loadExample = (ref: string) => {
    setSearchInput(ref);
    onSearchVerse(ref);
  };

  return (
    <div id="scripture-workspace" className="space-y-6">
      {/* Search Header */}
      <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-xl">
        <h2 className="text-xl font-serif text-gray-200 mb-2 flex items-center gap-2">
          <BookOpen className="text-amber-500 w-5 h-5" />
          Theological Scripture Workspace
        </h2>
        <p className="text-sm text-gray-400 mb-4 font-sans">
          Enter any Scripture passage or reference (e.g., <span className="text-amber-400 font-medium font-mono">Romans 8:1</span>, <span className="text-amber-400 font-medium font-mono">Genesis 1:1</span>, <span className="text-amber-400 font-medium font-mono">John 1:1</span>). Our Theological Intelligence Engine will dynamically index the original language text, align parallel translations, define Strong's indexes, map covenantal positions, and summarize historic commentaries.
        </p>
        
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-450 w-5 h-5" />
            <input 
              type="text" 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Query a verse (e.g., Galatians 2:20 or Ephesians 2:8)..."
              className="w-full bg-[#0a0a0a] border border-white/15 rounded-lg py-2.5 pl-11 pr-4 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-amber-600/50 font-mono transition-colors"
            />
          </div>
          <button 
            type="submit" 
            disabled={isLoading}
            className="bg-amber-600/20 border border-amber-600/50 hover:bg-amber-600/30 text-amber-500 disabled:bg-amber-950 disabled:text-amber-800 font-semibold px-5 py-2.5 rounded-lg text-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            {isLoading ? "Retrieving..." : "Explore Text"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {apiError && (
          <div className="mt-4 p-3 bg-red-950/20 border border-red-900/40 text-red-350 text-xs rounded-lg flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Theological System Error:</span>
              <span>{apiError}</span>
            </div>
          </div>
        )}

        {/* Examples */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span className="font-sans">Academic Benchmarks:</span>
          {["Genesis 1:1", "John 1:1", "Romans 8:1"].map((ref) => (
            <button
              key={ref}
              onClick={() => loadExample(ref)}
              className="bg-[#0a0a0a] hover:bg-white/5 text-gray-300 font-mono px-2.5 py-1 rounded border border-white/10 transition-colors cursor-pointer hover:border-amber-500/30"
            >
              {ref}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="py-20 flex flex-col items-center justify-center gap-4 bg-[#0d0d0d]/80 border border-white/10 rounded-xl">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="text-center">
            <p className="font-serif text-gray-200 text-lg">Inscribing Scripture Metadata</p>
            <p className="text-sm text-gray-400">Analyzing Greek/Hebrew lexicons, cross-checking timelines, and comparing John Gill & Matthew Henry...</p>
          </div>
        </div>
      )}

      {/* Semantic Vector Search Results Panel */}
      {!isLoading && searchResults && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 animate-fade-in"
        >
          {/* Results Action Header bar */}
          <div className="flex justify-between items-center bg-[#0d0d0d] border border-white/10 p-4 rounded-xl shadow-lg">
            <div className="flex items-center gap-2">
              <Sparkles className="text-amber-500 w-5 h-5" />
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-500 block">Theological AI Search Engine</span>
                <span className="text-sm text-gray-300 animate-fade-in">
                  Semantic results for <span className="font-mono text-amber-400 font-bold">"{searchResults.query}"</span>
                </span>
              </div>
            </div>
            {onClearSearchResults && (
              <button 
                onClick={onClearSearchResults}
                className="bg-white/5 hover:bg-white/10 border border-white/10 font-bold text-xs px-3 py-1.5 rounded transition cursor-pointer text-gray-300"
              >
                Clear Search & View Verse
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Scholarly Synthesis (RAG Context) - 7 cols */}
            <div className="lg:col-span-7 bg-[#0d0d0d] border border-white/10 rounded-xl p-6 space-y-4 shadow-lg flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 pb-2 border-b border-white/5">
                  <Book className="text-amber-500 w-4 h-4 text-amber-500 shrink-0" />
                  Scholarly Theological Synthesis
                </h4>
                <div className="mt-4 text-sm text-gray-350 leading-relaxed font-sans space-y-3 prose prose-invert select-text max-h-[500px] overflow-y-auto pr-2">
                  <p className="whitespace-pre-wrap font-light">
                    {searchResults.scholarlySynthesis}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex flex-wrap gap-2 items-center justify-between">
                <div className="flex gap-2">
                  {searchResults.anchoringCovenants.map((cov, idx) => (
                    <span key={idx} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] px-2.5 py-1 rounded font-serif italic">
                      {cov}
                    </span>
                  ))}
                </div>
                <button 
                  onClick={() => onSendToAssistant(`Expand on the following theological synthesis for: "${searchResults.query}". Explain the sovereign covenant transitions in deep detail.\n\nSynthesis Summary: ${searchResults.scholarlySynthesis.slice(0, 300)}...`)}
                  className="flex items-center gap-1.5 bg-amber-600/15 hover:bg-amber-600/25 text-[11px] text-amber-400 font-bold px-3 py-1.5 rounded-lg border border-amber-600/30 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  Explicate via Chat Expert
                </button>
              </div>
            </div>

            {/* Right Column: Semantically Matched Scriptures - 5 cols */}
            <div className="lg:col-span-5 bg-[#0d0d0d] border border-white/10 rounded-xl p-6 space-y-4 shadow-lg">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 pb-2 border-b border-white/5">
                <Network className="text-amber-500 w-4 h-4 text-amber-500 shrink-0" />
                Semantically Matched Scriptures
              </h4>
              <p className="text-[11px] text-gray-500 font-sans">
                These passages are dynamically scored based on conceptual and contextual alignment with your inquiry:
              </p>

              <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                {searchResults.localMatches.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 text-xs italic font-sans animate-fade-in">
                    No matching theological coordinates found in vectors. Try another inquiry.
                  </div>
                ) : (
                  searchResults.localMatches.map((m, index) => (
                    <div 
                      key={m.id || index}
                      className="bg-[#050505] p-3 p-3.5 border border-white/5 hover:border-amber-500/30 rounded-lg hover:bg-white/[0.01] transition-all group"
                    >
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="font-mono text-amber-500 font-bold text-sm">{m.reference}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/15 uppercase font-sans tracking-wide">
                          {m.covenant.split(" ")[0]} Covenant
                        </span>
                      </div>
                      
                      {/* Parallel verse showcase */}
                      <p className="text-xs text-gray-300 italic font-serif leading-relaxed line-clamp-3 select-text mb-2 border-l-2 border-white/10 pl-2">
                        "{m.translations.ESV}"
                      </p>

                      <p className="text-[10px] text-gray-400 leading-normal mb-3 font-sans">
                        <strong className="text-gray-400 font-sans">Theology:</strong> {m.theologicalCore}
                      </p>

                      <div className="flex justify-between items-center pt-2 border-t border-white/5">
                        <span className="text-[9px] text-gray-500 font-mono">Rank Match: {index + 1}</span>
                        <button 
                          onClick={() => {
                            setSearchInput(m.reference);
                            onSearchVerse(m.reference);
                          }}
                          className="bg-amber-600/10 hover:bg-amber-600/20 text-[10px] text-amber-500 px-3 py-1 rounded border border-amber-600/30 transition-all font-semibold flex items-center gap-1 group-hover:border-amber-500/60 cursor-pointer"
                        >
                          Load in Study Desk
                          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Scripture Study Panel */}
      {!isLoading && !searchResults && activeVerse && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Main Passages Header */}
          <div className="bg-[#0d0d0d] border border-white/10 rounded-xl overflow-hidden shadow-lg">
            <div className="bg-[#111] p-4 border-b border-white/10 flex flex-wrap justify-between items-center gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-500 font-sans">Active Expository Text</span>
                <h3 className="text-2xl font-serif text-gray-100 font-bold">{activeVerse.reference}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleBookmarkVerse}
                  disabled={bookmarking}
                  className={`text-[11px] px-3.5 py-1.5 rounded-md border font-sans uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                    bookmarkSuccess
                      ? "bg-green-600/10 text-green-400 border-green-600/30"
                      : bookmarkError
                      ? "bg-red-600/10 text-red-400 border-red-600/30"
                      : "bg-[#0a0a0a] hover:bg-white/5 text-gray-300 border-white/10 hover:border-amber-600/30"
                  }`}
                  title="Bookmark this scripture to your Personal Cabinet"
                >
                  {bookmarkSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-450 animate-bounce" />
                      Saved!
                    </>
                  ) : bookmarkError ? (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5 text-red-405" />
                      {bookmarkError.includes("already") ? "Already Saved" : "Error"}
                    </>
                  ) : bookmarking ? (
                    <>
                      <div className="w-3 h-3 border border-amber-500 border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                      Bookmark Verse
                    </>
                  )}
                </button>
                <span className="bg-[#0a0a0a] text-gray-300 text-xs px-3 py-1.5 rounded-md border border-white/10 flex items-center gap-1.5 font-sans">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Era: {activeVerse.timeline}
                </span>
                <span className="bg-[#0a0a0a] text-gray-300 text-xs px-3 py-1.5 rounded-md border border-white/10 flex items-center gap-1.5 font-sans">
                  <Users className="w-3.5 h-3.5 text-amber-500" />
                  Audience: {activeVerse.audience}
                </span>
              </div>
            </div>

            {/* Parallel Scripture Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
              {/* KJV */}
              <div className="p-6 space-y-3 bg-[#0a0a0a]/40">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-xs font-bold text-amber-500 uppercase tracking-widest font-sans">King James Version (KJV)</span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-mono">1611 Formal</span>
                </div>
                <p className="text-lg font-serif italic text-gray-300 leading-relaxed font-light select-text">
                  "{activeVerse.translations.KJV}"
                </p>
              </div>

              {/* ESV */}
              <div className="p-6 space-y-3 bg-white/[0.02]">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-xs font-bold text-amber-400/90 uppercase tracking-widest font-sans">English Standard (ESV)</span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-mono">Literal Study</span>
                </div>
                <p className="text-lg font-serif text-gray-100 leading-relaxed select-text">
                  "{activeVerse.translations.ESV}"
                </p>
              </div>

              {/* NASB */}
              <div className="p-6 space-y-3 bg-[#0a0a0a]/40">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-xs font-bold text-amber-500/80 uppercase tracking-widest font-sans">New American Std (NASB)</span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-mono">Strict Word</span>
                </div>
                <p className="text-lg font-serif text-gray-300 leading-relaxed font-light select-text">
                  "{activeVerse.translations.NASB}"
                </p>
              </div>
            </div>
          </div>

          {/* Covenant Placement and Dynamic Theology Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-[#0d0d0d] border border-white/10 rounded-xl p-5 space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <Scale className="text-amber-500 w-4 h-4" />
                Covenantal Taxonomy & Theological Core
              </h4>
              <div className="p-3.5 bg-[#0a0a0a] border border-white/10 rounded-lg">
                <div className="font-serif text-amber-400 text-base font-semibold mb-1">
                  Active Covenant Division: {activeVerse.covenant}
                </div>
                <p className="text-xs text-gray-400">
                  Hermeneutical framework specifying the jurisdictional boundaries, responsibilities, promises, and redemptive state governing this reference.
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase block mb-1">Literal Theological Intent:</span>
                <p className="text-sm font-sans text-gray-300 leading-relaxed select-text">
                  {activeVerse.theologicalCore}
                </p>
              </div>
              <div className="pt-2 border-t border-white/5">
                <span className="text-xs font-semibold text-gray-500 uppercase block mb-1">Literary Placement in Torah/Epistle:</span>
                <p className="text-xs font-sans text-gray-400 leading-relaxed">
                  {activeVerse.literaryContext}
                </p>
              </div>
            </div>

            <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-5 space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Network className="text-amber-500 w-4 h-4" />
                  Scriptural Cross-References
                </h4>
                <p className="text-[11px] text-gray-500 mb-3">
                  Click to exploreologically synchronized scriptures connected to typologies, prophecies, or covenants.
                </p>
                <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                  {activeVerse.crossReferences.map((xref, index) => (
                    <div 
                      key={index}
                      onClick={() => loadExample(xref.verse)}
                      className="bg-[#0a0a0a] hover:bg-white/5 p-2 text-xs border border-white/10 rounded hover:border-amber-500/30 cursor-pointer transition-all"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-mono text-amber-500 font-semibold">{xref.verse}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#111] text-gray-400 font-sans uppercase">
                          {xref.type.replace("-", " ")}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400">{xref.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              <button 
                onClick={() => onSendToAssistant(`Synthesise a deep bible study chain that links ${activeVerse.reference} with its cross references: ${activeVerse.crossReferences.map(x => x.verse).join(", ")}.`)}
                className="w-full mt-3 border border-white/10 hover:border-white/20 bg-[#0a0a0a] text-xs text-gray-305 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                Synthesize Study Chain in Assistant
              </button>
            </div>
          </div>

          {/* Original Languages Root Lexicon Analysis */}
          <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-6">
            <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
              <Languages className="text-amber-500 w-4 h-4" />
              Original Language Study (Strong's Concordance integration)
            </h4>
            <p className="text-xs text-gray-500 mb-4">
              Click any of the highlighted terms translated below to trigger Thayer's, Vines, and grammatical root word expositions.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeVerse.originalWords.map((word, index) => (
                <div 
                  key={index}
                  onClick={() => setSelectedWord(word)}
                  className={`p-3.5 border rounded-xl cursor-pointer transition-all duration-200 select-none ${
                    selectedWord?.strongs === word.strongs 
                      ? "bg-amber-500/10 border-amber-600/40 shadow-md transform scale-[1.01]" 
                      : "bg-[#0a0a0a] border-white/10 hover:border-white/20 hover:bg-[#111]"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1.5">
                    <div>
                      <span className="text-xs font-sans text-gray-400 font-semibold block">{word.englishWord}</span>
                      <span className="text-lg font-serif text-gray-100 font-bold block leading-tight">{word.original}</span>
                    </div>
                    <span className="bg-amber-500/10 text-amber-400 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border border-amber-500/20">
                      {word.strongs}
                    </span>
                  </div>
                  <div className="text-xs space-y-0.5">
                    <p className="text-[11px] font-mono text-gray-400">Translit: <span className="text-gray-200 italic">{word.translit}</span></p>
                    <p className="text-[11px] text-gray-500 font-sans truncate">Meaning: {word.meaning}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Word Detail Panel */}
            {selectedWord && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 p-4 border border-white/10 bg-[#0a0a0a] rounded-xl space-y-3"
              >
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-200 font-mono italic">"{selectedWord.englishWord}"</span>
                    <span className="text-lg text-amber-400 font-serif">{selectedWord.original}</span>
                    <span className="text-xs text-gray-405">({selectedWord.translit})</span>
                  </div>
                  <button 
                    onClick={() => setSelectedWord(null)}
                    className="text-xs text-gray-400 hover:text-gray-200 border border-white/10 hover:bg-white/5 px-2 py-1 rounded cursor-pointer transition-all"
                  >
                    Close Analysis
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase block mb-0.5">Phonetic Pronunciation:</span>
                    <p className="font-mono text-gray-300 font-semibold">{selectedWord.pronunciation}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase block mb-0.5">Strong's Registry Key:</span>
                    <p className="font-mono text-amber-400 font-semibold">{selectedWord.strongs} (Greek/Hebrew Index)</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase block mb-0.5">Grammar Classification:</span>
                    <p className="text-gray-300 font-sans">Root Word Theological Concept</p>
                  </div>
                </div>
                <div className="text-xs text-gray-350">
                  <span className="text-[10px] text-gray-500 uppercase block mb-1">Deep Lexical Exposition & Semantic Applications:</span>
                  <p className="leading-relaxed bg-[#111] border border-white/10 p-3 rounded text-gray-300 font-sans">
                    {selectedWord.meaning}
                  </p>
                </div>
                <div className="flex justify-start gap-2 pt-1">
                  <button 
                    onClick={() => onSendToAssistant(`Provide an exhaustive, theological, word-study essay explaining the significance of the original biblical term: "${selectedWord.original}" (${selectedWord.translit} - Strongs: ${selectedWord.strongs}), as used in ${activeVerse.reference}. Include root changes and usages across Jewish wisdom/Christian apostolic literature.`)}
                    className="flex items-center gap-1.5 bg-[#0a0a0a] hover:bg-white/5 text-[11px] text-gray-200 px-3 py-1.5 rounded-lg border border-white/10 transition"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Send exhaustive term-study to AI
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Historical Commentary Comparer */}
          <div className="bg-[#0d0d0d] border border-white/10 rounded-xl overflow-hidden shadow-lg">
            <div className="p-4 bg-[#111] border-b border-white/10 flex flex-wrap justify-between items-center gap-2">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <Book className="text-amber-500 w-4 h-4" />
                Historic Reformers & Post-Puritan Commentaries
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-[#0a0a0a] text-gray-400 px-2 py-1 rounded border border-white/10 font-mono uppercase">Compare Perspective Streams</span>
                {onOpenComparisonMode && (
                  <button
                    onClick={onOpenComparisonMode}
                    className="text-[10px] bg-amber-605/20 text-amber-450 hover:bg-amber-600/30 border border-amber-600/40 px-2 py-1 rounded font-sans uppercase font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Scale className="w-3 h-3 text-amber-500" />
                    Side-by-Side Mode
                  </button>
                )}
              </div>
            </div>

            {/* Commentary Tabs */}
            <div className="flex flex-wrap border-b border-white/10 bg-[#0a0a0a]/40">
              {activeVerse.commentaries.map((com) => (
                <button
                  key={com.source}
                  onClick={() => setActiveCommentaryTab(com.source)}
                  className={`px-5 py-3 text-xs font-sans font-medium transition-all border-b-2 cursor-pointer ${
                    activeCommentaryTab === com.source
                      ? "border-amber-500 text-amber-500 bg-[#0d0d0d] shadow-inner"
                      : "border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  }`}
                >
                  {com.source}
                </button>
              ))}
            </div>

            {/* Selected Commentary Box */}
            <div className="p-6 space-y-4">
              {activeVerse.commentaries
                .filter(c => c.source === activeCommentaryTab)
                .map((com, index) => (
                  <div key={index} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                      <div className="bg-[#0a0a0a] border border-white/5 p-2.5 rounded-lg">
                        <span className="text-[10px] text-gray-500 block">Theological Stance/Leaning:</span>
                        <span className="font-semibold text-gray-300 font-sans">{com.leaning}</span>
                      </div>
                      <div className="bg-[#0a0a0a] border border-white/5 p-2.5 rounded-lg md:col-span-2 lg:col-span-2">
                        <span className="text-[10px] text-gray-500 block">Publication Backdrop & Contextualization:</span>
                        <span className="font-sans text-gray-400">{com.historicalContext}</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-250 leading-relaxed font-sans bg-[#0a0a0a]/20 border border-white/10 p-4 rounded-xl font-light select-text">
                      "{com.text}"
                    </p>

                    {com.thematicPoints && com.thematicPoints.length > 0 && (
                      <div>
                        <span className="text-[10px] text-gray-500 uppercase block mb-1.5">Expository Core Points:</span>
                        <div className="flex flex-wrap gap-2">
                          {com.thematicPoints.map((pt, pIdx) => (
                            <span key={pIdx} className="bg-[#0a0a0a] text-gray-400 px-3 py-1 rounded-full text-xs font-mono border border-white/10">
                              • {pt}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>

          {/* Progressive Divine Revelation Track */}
          <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-lg">
            <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
              <Clock className="text-amber-500 w-4 h-4" />
              Progressive Divine Revelation Progression
            </h4>
            <p className="text-xs text-gray-500 mb-4">
              Illustrating the development of coordinates and redemptive themes across history (Transitioning from early types to ultimate fulfillment).
            </p>
            <div className="bg-[#0a0a0a] border border-white/10 p-5 rounded-xl border-l-4 border-l-amber-500">
              <span className="text-xs font-bold font-sans text-amber-500 uppercase tracking-widest block mb-1.5">Redemptive Progression</span>
              <p className="text-sm text-gray-300 leading-relaxed font-sans select-text">
                {activeVerse.progressiveTheme}
              </p>
              <div className="mt-4 flex gap-2">
                <button 
                  onClick={() => onSendToAssistant(`Synthesise a 400-word theological essay mapping the progressive development of the theme: "${activeVerse.progressiveTheme}" from the shadows of the Genesis covenants, the structural codes of Leviticus, the kingly records of Samuel, through to apostolic new creation reality described in Ephesians, and ending at Revelation.`)}
                  className="flex items-center gap-1.5 bg-[#0d0d0d] hover:bg-white/5 text-[11px] text-gray-350 px-3.5 py-1.5 rounded-lg border border-white/10 transition cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Map Theme Progression via AI Core
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {!isLoading && !activeVerse && (
        <div className="py-24 text-center border border-dashed border-white/10 bg-[#0d0d0d]/40 rounded-xl p-8 shadow-inner">
          <Book className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-serif text-gray-300 mb-1 font-semibold">Workspace Standby</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto mb-4">
            No verse is currently loaded in the active workspace. Type a biblical reference in the bar above or search on the Theology Explorer to begin academic analysis.
          </p>
          <div className="flex justify-center gap-2">
            <button 
              onClick={() => loadExample("Romans 8:1")}
              className="bg-[#0d0d0d] hover:bg-white/5 text-xs px-4 py-2 rounded-lg border border-white/10 text-gray-300 transition-all cursor-pointer"
            >
              Analyze Romans 8:1
            </button>
            <button 
              onClick={() => loadExample("Genesis 1:1")}
              className="bg-[#0d0d0d] hover:bg-white/5 text-xs px-4 py-2 rounded-lg border border-white/10 text-gray-300 transition-all cursor-pointer"
            >
              Analyze Genesis 1:1
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
