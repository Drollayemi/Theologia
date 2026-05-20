import React, { useState, useEffect } from "react";
import { 
  Book, 
  Sparkles, 
  Scale, 
  BookOpen, 
  CheckSquare, 
  Square, 
  Search, 
  Filter, 
  FileText, 
  HelpCircle,
  Clock,
  ExternalLink,
  ArrowRight
} from "lucide-react";
import { motion } from "motion/react";
import { CuratedVerse, CommentaryExcerpt } from "../types";

interface CommentaryComparerProps {
  activeVerse: CuratedVerse | null;
  onSearchVerse: (reference: string) => void;
  onSendToAssistant: (prompt: string) => void;
}

export default function CommentaryComparer({
  activeVerse,
  onSearchVerse,
  onSendToAssistant
}: CommentaryComparerProps) {
  const [searchInput, setSearchInput] = useState("");
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [keywordFilter, setKeywordFilter] = useState("");

  // Auto-select first two commentaries when active verse changes
  useEffect(() => {
    if (activeVerse && activeVerse.commentaries) {
      const sources = activeVerse.commentaries.map(c => c.source);
      // Select first two by default
      setSelectedSources(sources.slice(0, 2));
    }
  }, [activeVerse]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchVerse(searchInput.trim());
    }
  };

  const toggleSource = (source: string) => {
    setSelectedSources(prev => 
      prev.includes(source) 
        ? prev.filter(s => s !== source)
        : [...prev, source]
    );
  };

  const selectAll = () => {
    if (activeVerse) {
      setSelectedSources(activeVerse.commentaries.map(c => c.source));
    }
  };

  const clearAll = () => {
    setSelectedSources([]);
  };

  // Helper to highlight search/filter term in text
  const highlightText = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const regex = new RegExp(`(${highlight.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, "gi");
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) 
            ? <mark key={i} className="bg-amber-500/30 text-amber-200 px-0.5 rounded font-medium">{part}</mark>
            : part
        )}
      </>
    );
  };

  const handleAISynthesize = () => {
    if (!activeVerse || selectedSources.length === 0) return;
    
    const sourcesStr = selectedSources.join(", ");
    const prompt = `Perform an academic, multi-perspective theological synthesis of ${activeVerse.reference} comparing the viewpoints of: ${sourcesStr}.
    
Focus on:
1. Historical and political contexts of these commentators.
2. The core theological tensions between their traditions (e.g., Reformed/Calvinist vs. Wesleyan/Arminian or Puritan devotional).
3. How they interpret key original Hebrew/Greek terms in this passage.
4. Harmonious insights or ultimate legacy applications.

Render a comparative summary table and outline the key hermeneutical distinctions.`;

    onSendToAssistant(prompt);
  };

  return (
    <div id="commentary-comparer-root" className="space-y-6">
      {/* Expository Anchor Banner */}
      {activeVerse && (
        <div id="compare-text-anchor" className="bg-[#0d0d0d] border border-white/10 rounded-xl p-5 shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4 mb-4">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-500 block">Expository Anchor Passage</span>
              <h3 className="text-xl font-serif text-gray-100 font-bold">{activeVerse.reference}</h3>
            </div>
            
            {/* Quick verse search within compare view */}
            <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                <input 
                  type="text" 
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Lookup parallel passage..."
                  className="w-full bg-[#050505] border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-amber-600/40 font-mono transition-all"
                />
              </div>
              <button 
                type="submit"
                className="bg-amber-600/15 border border-amber-600/30 text-amber-400 hover:bg-amber-600/25 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                Go
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#050505] p-3 rounded-lg border border-white/5">
              <span className="text-[10px] text-gray-500 block uppercase mb-1">Literal Translation (ESV)</span>
              <p className="text-sm font-serif text-gray-200 leading-relaxed italic">
                "{activeVerse.translations.ESV}"
              </p>
            </div>
            <div className="bg-[#050505] p-3 rounded-lg border border-white/5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-gray-500 block uppercase mb-1">Covenant Paradigm</span>
                <span className="text-xs text-amber-400 font-medium">{activeVerse.covenant}</span>
              </div>
              <div className="pt-2 border-t border-white/5 mt-2 flex justify-between text-[11px] text-gray-450 font-mono">
                <span>Era: {activeVerse.timeline}</span>
                <span>Audience: {activeVerse.audience}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selector & Filter Controls Strip */}
      {activeVerse && activeVerse.commentaries && activeVerse.commentaries.length > 0 && (
        <div id="compare-controls" className="bg-[#0d0d0d] border border-white/10 rounded-xl p-5 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <Scale className="text-amber-500 w-4 h-4" />
                Commentary Stream Selection
              </h4>
              <p className="text-[11px] text-gray-500">
                Select theological streams to position side-by-side for comparison.
              </p>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={selectAll} 
                className="text-[10.5px] bg-[#050505] hover:bg-white/5 border border-white/10 hover:border-white/20 px-2.5 py-1.5 rounded text-gray-400 font-medium transition cursor-pointer"
              >
                Select All
              </button>
              <button 
                onClick={clearAll} 
                className="text-[10.5px] bg-[#050505] hover:bg-white/5 border border-white/10 hover:border-white/20 px-2.5 py-1.5 rounded text-gray-400 font-medium transition cursor-pointer"
              >
                Deselect All
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            {/* Stream toggle chips */}
            <div className="flex flex-wrap gap-2">
              {activeVerse.commentaries.map(com => {
                const isSelected = selectedSources.includes(com.source);
                return (
                  <button
                    key={com.source}
                    onClick={() => toggleSource(com.source)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-sans cursor-pointer ${
                      isSelected 
                        ? "bg-amber-600/10 border-amber-500/40 text-amber-400 font-medium" 
                        : "bg-[#050505] border-white/5 text-gray-400 hover:text-gray-250 hover:bg-white/[0.02]"
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-gray-500" />
                    )}
                    <span>{com.source}</span>
                  </button>
                );
              })}
            </div>

            {/* Keyword filter search */}
            <div className="relative w-full sm:w-64 shrink-0">
              <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 w-3.5 h-3.5" />
              <input 
                type="text"
                value={keywordFilter}
                onChange={(e) => setKeywordFilter(e.target.value)}
                placeholder="Filter texts by term..."
                className="w-full bg-[#050505] border border-white/10 rounded-lg py-1.5 pl-8 pr-3 text-xs text-gray-300 placeholder-gray-500 focus:outline-none focus:border-amber-600/40 font-sans transition-all"
              />
            </div>
          </div>
        </div>
      )}

      {/* Comparison Grid */}
      {activeVerse && (
        <div id="commentary-compare-grid" className="space-y-4">
          {selectedSources.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-white/10 bg-[#0d0d0d]/30 rounded-xl">
              <Scale className="w-10 h-10 text-gray-650 mx-auto mb-3" />
              <p className="text-sm text-gray-400 font-medium">No streams selected</p>
              <p className="text-xs text-gray-500 mt-1">Please check at least one commentary source checkbox above to initialize comparison.</p>
            </div>
          ) : (
            <>
              {/* Header Action Row */}
              <div className="flex justify-between items-center bg-[#0d0d0d]/40 p-3 rounded-lg border border-white/10">
                <span className="text-[11px] text-gray-400 font-mono">
                  Comparing <strong className="text-amber-500">{selectedSources.length}</strong> theological streams
                </span>
                <button
                  onClick={handleAISynthesize}
                  className="flex items-center gap-1.5 bg-amber-600/15 hover:bg-amber-600/25 text-xs text-amber-400 font-bold px-3 py-1.5 rounded border border-amber-600/30 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Request AI Multi-Perspective Analysis
                </button>
              </div>

              {/* Grid block */}
              <div className={`grid grid-cols-1 gap-6 ${
                selectedSources.length === 1 
                  ? "md:grid-cols-1" 
                  : selectedSources.length === 2 
                    ? "md:grid-cols-2" 
                    : "md:grid-cols-2 lg:grid-cols-3"
              }`}>
                {activeVerse.commentaries
                  .filter(com => selectedSources.includes(com.source))
                  .map((com, index) => {
                    const textMatchesFilter = keywordFilter 
                      ? com.text.toLowerCase().includes(keywordFilter.toLowerCase())
                      : true;

                    return (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={com.source || index}
                        className={`bg-[#0d0d0d] border rounded-xl overflow-hidden flex flex-col justify-between shadow-lg transition-all ${
                          textMatchesFilter 
                            ? "border-white/10 hover:border-amber-500/20" 
                            : "border-white/5 opacity-50"
                        }`}
                      >
                        <div>
                          {/* Card Header */}
                          <div className="bg-[#111] p-4 border-b border-white/5 flex flex-col gap-1">
                            <h5 className="font-serif text-amber-400 font-bold text-sm">{com.source}</h5>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/15 px-2 py-0.5 rounded font-medium uppercase font-sans">
                                {com.leaning}
                              </span>
                            </div>
                          </div>

                          {/* Historical context notes */}
                          <div className="p-3.5 bg-[#050505]/40 border-b border-white/5 flex items-start gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-gray-600 shrink-0 mt-0.5" />
                            <div className="space-y-0.5">
                              <span className="text-[8.5px] uppercase tracking-wider text-gray-500 font-bold block">Historical Backdrop</span>
                              <span className="text-[11px] text-gray-400 font-sans leading-normal line-clamp-2">
                                {com.historicalContext}
                              </span>
                            </div>
                          </div>

                          {/* Commentary Text */}
                          <div className="p-5 space-y-4">
                            <div className="text-xs text-gray-250 leading-relaxed font-sans select-text max-h-[350px] overflow-y-auto pr-1">
                              {keywordFilter && !textMatchesFilter ? (
                                <p className="text-gray-500 italic text-center py-4">
                                  No matches for "{keywordFilter}" in this text.
                                </p>
                              ) : (
                                <p className="font-light">
                                  "{highlightText(com.text, keywordFilter)}"
                                </p>
                              )}
                            </div>

                            {/* Core thematic points */}
                            {com.thematicPoints && com.thematicPoints.length > 0 && (
                              <div className="space-y-1 pt-3 border-t border-white/5">
                                <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold">Key Expositions:</span>
                                <div className="flex flex-wrap gap-1">
                                  {com.thematicPoints.map((pt, pIdx) => (
                                    <span key={pIdx} className="bg-[#050505] text-[10px] text-gray-400 border border-white/10 px-2.5 py-0.5 rounded-full font-sans">
                                      {pt}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interactive trigger specifically for this commentary */}
                        <div className="p-3 bg-[#111]/30 border-t border-white/5 flex gap-2">
                          <button 
                            onClick={() => onSendToAssistant(`Explicate John Gill's/Matthew Henry's/Adam Clarke's (specify matching: ${com.source}) theological view on ${activeVerse.reference} in deep detail. Outline their systematic positions, potential criticisms, and key pastoral take-aways based on the following snippet: "${com.text.slice(0, 150)}..."`)}
                            className="bg-[#050505] hover:bg-white/5 border border-white/10 text-[10px] text-gray-300 py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 transition w-full cursor-pointer font-semibold"
                          >
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            Deepen stream via Assistant
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
              </div>
            </>
          )}
        </div>
      )}

      {/* Standby State without verse selection */}
      {!activeVerse && (
        <div className="py-24 text-center border border-dashed border-white/10 bg-[#0d0d0d]/40 rounded-xl p-8 shadow-inner">
          <Book className="w-12 h-12 text-gray-600 mx-auto mb-4 animate-pulse" />
          <h3 className="text-lg font-serif text-gray-300 mb-1 font-semibold">Comparison Desk Standby</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto mb-4">
            No active scripture passage has been populated for the multi-perspective side-by-side comparison mode yet.
          </p>
          <div className="flex justify-center gap-2">
            <button 
              onClick={() => onSearchVerse("Romans 8:1")}
              className="bg-[#0d0d0d] hover:bg-white/5 text-xs px-4 py-2 rounded-lg border border-white/10 text-gray-300 transition-all cursor-pointer font-serif"
            >
              Expose Romans 8:1
            </button>
            <button 
              onClick={() => onSearchVerse("Ephesians 2:8")}
              className="bg-[#0d0d0d] hover:bg-white/5 text-xs px-4 py-2 rounded-lg border border-white/10 text-gray-300 transition-all cursor-pointer font-serif"
            >
              Expose Ephesians 2:8
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
