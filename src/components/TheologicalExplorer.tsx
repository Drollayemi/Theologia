import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Layers, 
  Users, 
  Clock, 
  Sparkles, 
  Search, 
  BookOpen, 
  Activity, 
  Scale, 
  Dna,
  ArrowRight,
  ChevronRight,
  Printer
} from "lucide-react";
import { motion } from "motion/react";
import { CuratedTopic } from "../types";

interface TheologicalExplorerProps {
  onSendToAssistant: (prompt: string) => void;
  onSearchVerse: (reference: string) => void;
}

export default function TheologicalExplorer({
  onSendToAssistant,
  onSearchVerse
}: TheologicalExplorerProps) {
  const [activeSubTab, setActiveSubTab] = useState<"topics" | "doctrine" | "character" | "progression">("topics");
  
  // Topic state
  const [topics, setTopics] = useState<CuratedTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<CuratedTopic | null>(null);
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [customTopicQuery, setCustomTopicQuery] = useState("");

  // Doctrine state
  const [doctrineSubject, setDoctrineSubject] = useState("Justification and Righteousness under Faith vs Law");
  const [doctrineScriptures, setDoctrineScriptures] = useState("Romans 3:20-28, Galatians 2:16");
  const [doctrineReport, setDoctrineReport] = useState<string | null>(null);
  const [loadingDoctrine, setLoadingDoctrine] = useState(false);

  // Character state
  const [characterName, setCharacterName] = useState("David");
  const [characterReport, setCharacterReport] = useState<string | null>(null);
  const [loadingCharacter, setLoadingCharacter] = useState(false);

  // Progression state
  const [progressionTheme, setProgressionTheme] = useState("The Priesthood and Sacrificial System");
  const [progressionReport, setProgressionReport] = useState<string | null>(null);
  const [loadingProgression, setLoadingProgression] = useState(false);

  // Load basic topics on start
  useEffect(() => {
    fetch("/api/topics")
      .then(res => res.json())
      .then(data => {
        if (data.topics) {
          setTopics(data.topics);
          if (data.topics.length > 0) {
            setSelectedTopic(data.topics[0]);
          }
        }
      })
      .catch(err => console.error("Error loading topics:", err));
  }, []);

  const handleTopicExplore = async (topicId: string) => {
    setLoadingTopic(true);
    try {
      const res = await fetch(`/api/topics/${topicId.toLowerCase().trim()}`);
      const data = await res.json();
      if (data.data) {
        setSelectedTopic(data.data);
        // Add to topics panel list if not exists
        if (!topics.find(t => t.id === data.data.id)) {
          setTopics(prev => [...prev, data.data]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTopic(false);
    }
  };

  const handleDoctrinalCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingDoctrine(true);
    setDoctrineReport(null);
    try {
      const res = await fetch("/api/doctrinal-compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: doctrineSubject, scriptures: doctrineScriptures })
      });
      const data = await res.json();
      if (data.comparativeReport) {
        setDoctrineReport(data.comparativeReport);
      } else {
        setDoctrineReport(data.error || "Failed to analyze doctrines.");
      }
    } catch (err: any) {
      setDoctrineReport(err.message || "Network Error.");
    } finally {
      setLoadingDoctrine(false);
    }
  };

  const handleCharacterAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingCharacter(true);
    setCharacterReport(null);
    try {
      const res = await fetch("/api/character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: characterName })
      });
      const data = await res.json();
      if (data.profile) {
        setCharacterReport(data.profile);
      } else {
        setCharacterReport(data.error || "Failed to analyze bibical figure.");
      }
    } catch (err: any) {
      setCharacterReport(err.message || "Network Error.");
    } finally {
      setLoadingCharacter(false);
    }
  };

  const handleProgressionAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProgression(true);
    setProgressionReport(null);
    try {
      const res = await fetch("/api/revelation-progression", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: progressionTheme })
      });
      const data = await res.json();
      if (data.progression) {
        setProgressionReport(data.progression);
      } else {
        setProgressionReport(data.error || "Failed to compile redemptive progression.");
      }
    } catch (err: any) {
      setProgressionReport(err.message || "Network Error.");
    } finally {
      setLoadingProgression(false);
    }
  };

  // Simple Markdown Renderer locally to guarantee compile safety and quick styles
  const renderSimpleMarkdown = (text: string) => {
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###")) {
        return <h5 key={idx} className="text-base font-serif font-semibold text-amber-400 mt-4 mb-2">{trimmed.slice(3).replace(/\*/g, "")}</h5>;
      }
      if (trimmed.startsWith("##")) {
        return <h4 key={idx} className="text-lg font-serif font-bold text-slate-100 mt-5 mb-2.5 pb-1 border-b border-slate-800">{trimmed.slice(2).replace(/\*/g, "")}</h4>;
      }
      if (trimmed.startsWith("#")) {
        return <h3 key={idx} className="text-xl font-serif font-extrabold text-amber-500 mt-6 mb-3">{trimmed.slice(1).replace(/\*/g, "")}</h3>;
      }
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        // Find if line has bold bits inside
        const formattedLine = formatBold(trimmed.slice(1).trim());
        return <li key={idx} className="text-sm text-slate-300 ml-4 list-disc marker:text-amber-500 py-0.5">{formattedLine}</li>;
      }
      if (/^\d+\./.test(trimmed)) {
        const index = trimmed.indexOf(".");
        const count = trimmed.slice(0, index + 1);
        const formattedLine = formatBold(trimmed.slice(index + 1).trim());
        return <p key={idx} className="text-sm text-slate-300 ml-4 py-0.5"><span className="font-semibold text-amber-400 font-mono mr-1">{count}</span> {formattedLine}</p>;
      }
      if (trimmed === "") {
        return <div key={idx} className="h-2" />;
      }
      return <p key={idx} className="text-sm text-slate-300 leading-relaxed font-sans mb-2 font-light">{formatBold(trimmed)}</p>;
    });
  };

  const formatBold = (str: string) => {
    const parts = str.split(/\*\*([^*]+)\*\*/g);
    if (parts.length === 1) return str;
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-amber-300">{part}</strong> : part);
  };

  return (
    <div className="space-y-6" id="theology-explorer-root">
      {/* Sub tabs header */}
      <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-3 flex flex-wrap gap-2 shadow-lg">
        <button
          onClick={() => setActiveSubTab("topics")}
          className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-sans font-semibold cursor-pointer transition-all ${
            activeSubTab === "topics"
              ? "bg-amber-600/20 border border-amber-600/50 text-amber-500 font-bold"
              : "bg-[#0a0a0a] hover:bg-white/5 text-gray-300 border border-white/10"
          }`}
        >
          <Compass className="w-4 h-4" />
          Topic Explorer
        </button>
        <button
          onClick={() => setActiveSubTab("doctrine")}
          className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-sans font-semibold cursor-pointer transition-all ${
            activeSubTab === "doctrine"
              ? "bg-amber-600/20 border border-amber-600/50 text-amber-500 font-bold"
              : "bg-[#0a0a0a] hover:bg-white/5 text-gray-300 border border-white/10"
          }`}
        >
          <Layers className="w-4 h-4" />
          Doctrinal Analyzer
        </button>
        <button
          onClick={() => setActiveSubTab("character")}
          className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-sans font-semibold cursor-pointer transition-all ${
            activeSubTab === "character"
              ? "bg-amber-600/20 border border-amber-600/50 text-amber-500 font-bold"
              : "bg-[#0a0a0a] hover:bg-white/5 text-gray-300 border border-white/10"
          }`}
        >
          <Users className="w-4 h-4" />
          Character Bio Profile
        </button>
        <button
          onClick={() => setActiveSubTab("progression")}
          className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-sans font-semibold cursor-pointer transition-all ${
            activeSubTab === "progression"
              ? "bg-amber-600/20 border border-amber-600/50 text-amber-500 font-bold"
              : "bg-[#0a0a0a] hover:bg-white/5 text-gray-300 border border-white/10"
          }`}
        >
          <Clock className="w-4 h-4" />
          Theme Revelation Progression
        </button>
      </div>

      {/* 1. TOPICS MODULE */}
      {activeSubTab === "topics" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Topics list panel */}
          <div className="lg:col-span-1 bg-[#0d0d0d] border border-white/10 rounded-xl p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-2 font-serif">Theology Directory</h3>
              <form onSubmit={(e) => { e.preventDefault(); if (customTopicQuery.trim()) handleTopicExplore(customTopicQuery); }} className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                <input
                  type="text"
                  value={customTopicQuery}
                  onChange={(e) => setCustomTopicQuery(e.target.value)}
                  placeholder="Analyze custom topic..."
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg py-1.5 pl-8 pr-2 text-xs text-gray-200 placeholder-gray-550 focus:outline-none focus:border-amber-600/50"
                />
              </form>
            </div>

            <div className="space-y-1 max-h-[400px] overflow-y-auto pr-1">
              {topics.map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTopic(t)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs font-sans font-medium hover:bg-white/5 border transition cursor-pointer flex justify-between items-center ${
                    selectedTopic?.id === t.id
                      ? "bg-white/5 border-white/10 text-amber-550"
                      : "bg-[#0a0a0a] border-transparent text-gray-300"
                  }`}
                >
                  <span className="truncate">{t.name}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-amber-550/70" />
                </button>
              ))}
              {topics.length === 0 && (
                <div className="text-xs text-gray-500 p-2 italic font-mono">Loading topics...</div>
              )}
            </div>

            <div className="p-3 bg-amber-550/5 rounded-lg border border-white/5 text-[11px] text-gray-400 leading-relaxed">
              <span className="font-bold uppercase block mb-0.5 text-amber-500">Note on Topics:</span>
              <span>If you input any unindexed term, our Theological Intelligence Engine will instantly compile a systematic dossier in the backdrop memory.</span>
            </div>
          </div>

          {/* Active Topic workspace */}
          <div className="lg:col-span-3 bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-xl space-y-6">
            {loadingTopic && (
              <div className="py-24 text-center space-y-3 bg-[#0a0a0a]/50 border border-white/5 rounded-xl">
                <Activity className="w-10 h-10 text-amber-500 animate-pulse mx-auto" />
                <p className="font-serif text-gray-200 text-lg">Assembling Dynamic Topical Archive</p>
                <p className="text-xs text-gray-400">Comparing biblical covenants, retrieving root terms, and outlining preaching notes...</p>
              </div>
            )}

            {!loadingTopic && selectedTopic && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6" id="topic-workspace-panel">
                <div className="border-b border-white/10 pb-3">
                  <span className="text-xs uppercase tracking-widest text-amber-500 font-sans block font-semibold">Covenant Theme Profile</span>
                  <h2 className="text-2xl font-serif text-gray-100 font-bold">{selectedTopic.name}</h2>
                </div>

                {/* Covenant Transition */}
                <div className="p-4 bg-[#0a0a0a] border border-white/10 rounded-xl border-l-4 border-l-amber-500 space-y-1">
                  <h4 className="text-xs font-bold uppercase text-amber-500 font-sans tracking-widest">Covenant Progressive Shifts</h4>
                  <p className="text-xs text-gray-300 leading-relaxed font-sans">{selectedTopic.covenantDistinction}</p>
                </div>

                {/* Scriptures & Greek/Hebrew side columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Foundational Scriptures */}
                  <div className="md:col-span-1 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                      Key Scripture Anchors
                    </h4>
                    <div className="space-y-2">
                      {selectedTopic.coreScriptures.map((ref, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => onSearchVerse(ref)}
                          className="bg-[#0a0a0a] hover:bg-white/5 hover:border-amber-500/30 border border-white/10 p-2 rounded cursor-pointer transition-all flex justify-between items-center"
                        >
                          <span className="text-xs font-mono text-amber-500 font-semibold">{ref}</span>
                          <span className="text-[9px] text-gray-500 font-sans uppercase">Explore Verse</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Greek Hebrew Roots */}
                  <div className="md:col-span-2 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                      <Dna className="w-3.5 h-3.5 text-amber-500" />
                      Original Root Terminology & Expository Definitions
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedTopic.greekHebrewRoots?.map((root, idx) => (
                        <div key={idx} className="bg-[#0a0a0a] p-3 border border-white/10 rounded-lg">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] text-gray-500 font-mono font-semibold">{root.englishWord}</span>
                            <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded font-mono">{root.strongs}</span>
                          </div>
                          <p className="text-base font-serif text-gray-200 font-semibold">{root.original} <span className="text-xs text-gray-400 font-sans">({root.translit})</span></p>
                          <p className="text-[11px] text-gray-450 mt-1 leading-normal">{root.meaning}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Comparative Doctrinal Perspectives */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Comparative Doctrinal Traditions Matrix</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {selectedTopic.doctrinalPerspectives.map((dp, idx) => (
                      <div key={idx} className="bg-[#0a0a0a]/40 p-3.5 rounded-lg border border-white/10 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500 block mb-1.5 border-b border-white/5 pb-1">{dp.tradition}</span>
                          <p className="text-xs text-gray-305 leading-relaxed font-sans font-light">{dp.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preaching Guide */}
                <div className="border-t border-white/10 pt-5 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Homiletical Sermon Outline Sketch</h4>
                  <div className="bg-[#0a0a0a] p-5 rounded-xl border border-white/10 space-y-3 select-text">
                    <div>
                      <span className="text-[9px] uppercase tracking-widest text-amber-500 font-mono">Suggested Outline Title</span>
                      <h4 className="text-base font-serif font-bold text-gray-100">{selectedTopic.sermonOutline.title}</h4>
                    </div>
                    <p className="text-xs text-gray-450 italic">"Introduction: {selectedTopic.sermonOutline.introduction}"</p>
                    <div className="pl-4 space-y-1">
                      {selectedTopic.sermonOutline.points.map((pt, pIdx) => (
                        <p key={pIdx} className="text-xs text-gray-200 font-sans leading-relaxed">
                          <span className="font-semibold text-amber-505">{pIdx+1}.</span> {pt}
                        </p>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-white/5 text-xs">
                      <span className="text-[10px] uppercase text-gray-500 font-mono block">Pastoral Call to Action:</span>
                      <p className="text-gray-300 font-sans leading-normal mt-0.5">{selectedTopic.sermonOutline.application}</p>
                    </div>
                  </div>
                </div>

                {/* Send helper to Sermon Generator */}
                <div className="flex gap-2">
                  <button
                    onClick={() => onSendToAssistant(`Compile an exhaustive homiletical sermon outline on the theological topic: "${selectedTopic.name}" citing these scriptures: ${selectedTopic.coreScriptures.join(", ")}.`)}
                    className="flex-1 bg-[#0a0a0a] hover:bg-white/5 border border-white/10 py-2 rounded-lg text-xs font-sans font-semibold text-gray-305 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Load full Outline generation in Assistant
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* 2. DOCTRINAL COMPARE */}
      {activeSubTab === "doctrine" && (
        <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-xl space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-xl font-serif text-gray-200 font-bold flex items-center gap-2">
              <Scale className="text-amber-500 w-5 h-5 flex-shrink-0" />
              Comparative Doctrinal Analysis Center
            </h2>
            <p className="text-xs text-gray-400 mt-1 font-sans">
              Input a subject matter, controversial doctrine, or select some biblical verses. Our Theological Intelligence Engine will neutrally draft a side-by-side assessment of major church heritages (Pentecostal, Reformed, Baptist, Catholicism, Word of Faith), listing their theological axioms and scriptures without saying one tradition is absolute truth.
            </p>
          </div>

          <form onSubmit={handleDoctrinalCompare} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#0a0a0a] p-4 border border-white/10 rounded-xl">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[11px] font-semibold text-gray-400 uppercase font-mono block">Theological Question / Doctrine Topic</label>
              <input 
                type="text" 
                value={doctrineSubject}
                onChange={(e) => setDoctrineSubject(e.target.value)}
                placeholder="Compare grace and law in new birth, eternal security vs loss of salvation, etc..."
                className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded-lg py-2 px-3 text-xs text-gray-100 placeholder-gray-500 transition-all font-sans focus:outline-none"
              />
            </div>
            <div className="md:col-span-1 flex flex-col justify-end space-y-1">
              <label className="text-[11px] font-semibold text-gray-400 uppercase font-mono block">Anchoring Scriptures Selection</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={doctrineScriptures}
                  onChange={(e) => setDoctrineScriptures(e.target.value)}
                  placeholder="e.g. Ephesians 1:3-4"
                  className="w-full bg-[#0d0d0d] border border-white/10 focus:border-amber-600/50 rounded-lg py-2 px-3 text-xs text-gray-100 placeholder-gray-500 transition-all font-mono focus:outline-none"
                />
                <button 
                  type="submit" 
                  disabled={loadingDoctrine}
                  className="bg-amber-600/20 border border-amber-600/50 hover:bg-amber-600/30 text-amber-500 font-bold px-4 py-2 rounded-lg text-xs shrink-0 cursor-pointer transition-all active:scale-95"
                >
                  {loadingDoctrine ? "Analyzing..." : "Compare"}
                </button>
              </div>
            </div>
          </form>

          {loadingDoctrine && (
            <div className="py-24 text-center space-y-3 bg-[#0a0a0a]/50 border border-white/5 rounded-xl">
              <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="font-serif text-gray-200 text-sm">Harmonizing Hermeneutical Systems...</p>
              <p className="text-[11px] text-gray-500">Retrieving textual decrees from Reformed Covenant, Wesleyan, and Experiential Charismatic frameworks...</p>
            </div>
          )}

          {doctrineReport && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 select-text">
              <div className="flex justify-between items-center bg-[#0a0a0a] p-3 rounded-lg border border-white/10">
                <span className="text-xs text-gray-300 font-sans flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Neutral Scholarly Report Compiled Successfully
                </span>
                <button 
                  onClick={() => onSendToAssistant(`Save this comparative doctrinal report as a personal study guide: ${doctrineSubject}. Here is the compiled analysis: ${doctrineReport}`)}
                  className="text-[11px] border border-white/10 text-gray-300 px-3 py-1 rounded bg-[#0d0d0d] hover:bg-white/5 cursor-pointer transition-all"
                >
                  Send to Notebook/Assistant
                </button>
              </div>
              <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-xl space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {renderSimpleMarkdown(doctrineReport)}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* 3. CHARACTER BIO PROFILE */}
      {activeSubTab === "character" && (
        <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-xl space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-xl font-serif text-gray-200 font-bold flex items-center gap-2">
              <Users className="text-amber-500 w-5 h-5 flex-shrink-0" />
              Biblical Character Analysis Suite
            </h2>
            <p className="text-xs text-gray-400 mt-1 font-sans">
              Explore covenants, psychological leadership arcs, tragic moral collapses, and messianic shadow types surrounding any figure throughout Genesis or Patmos apostolic history.
            </p>
          </div>

          <form onSubmit={handleCharacterAnalyze} className="flex gap-2 p-3 bg-[#0a0a0a] border border-white/10 rounded-xl">
            <div className="relative flex-1">
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4.5 h-4.5" />
              <input
                type="text"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                placeholder="Enter character name (e.g., Abraham, Moses, David, Elijah, Apostle Paul, Joseph)..."
                className="w-full bg-[#0d0d0d] border border-white/15 focus:border-amber-600/50 rounded-lg py-2 pl-10 pr-4 text-xs text-gray-100 placeholder-gray-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loadingCharacter}
              className="bg-amber-600/20 border border-amber-600/50 hover:bg-amber-600/30 text-amber-500 font-bold px-5 py-2 rounded-lg text-xs cursor-pointer transition-all active:scale-95"
            >
              {loadingCharacter ? "Assembling Bio..." : "Explicate Character"}
            </button>
          </form>

          {loadingCharacter && (
            <div className="py-24 text-center space-y-3 bg-[#0a0a0a]/50 border border-white/5 rounded-xl">
              <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="font-serif text-gray-200 text-sm">Aligning Historical Records & Typologies...</p>
            </div>
          )}

          {characterReport && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 select-text">
              <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-xl space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {renderSimpleMarkdown(characterReport)}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* 4. THEMATIC PROGRESSION */}
      {activeSubTab === "progression" && (
        <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-xl space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-xl font-serif text-gray-200 font-bold flex items-center gap-2">
              <Clock className="text-amber-500 w-5 h-5 flex-shrink-0" />
              Revelation Progression Mapping Engine
            </h2>
            <p className="text-xs text-gray-400 mt-1 font-sans">
              Trace how deep biblical concepts develop from early Genesis shadows (Edenic parameters) through Leviticus ceremonial law, Gospel fulfillments, Epistles instruction, and apocalyptic Revelation.
            </p>
          </div>

          <form onSubmit={handleProgressionAnalyze} className="flex flex-col sm:flex-row gap-3 p-4 bg-[#0a0a0a] border border-white/10 rounded-xl">
            <div className="flex-1 space-y-1">
              <label className="text-[10px] uppercase font-mono tracking-wider text-gray-400 font-bold block">Redemptive Theme to Trace</label>
              <input
                type="text"
                value={progressionTheme}
                onChange={(e) => setProgressionTheme(e.target.value)}
                placeholder="The Sacrificial System, Priesthood, The Temple, The Sceptre of Kingdom governance, Righteousness..."
                className="w-full bg-[#0d0d0d] border border-white/15 focus:border-amber-600/50 rounded-lg py-2 px-3 text-xs text-gray-100 placeholder-gray-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col justify-end pt-2 sm:pt-0">
              <button
                type="submit"
                disabled={loadingProgression}
                className="bg-amber-600/20 border border-amber-600/50 hover:bg-amber-600/30 text-amber-500 font-bold px-5 py-2.5 rounded-lg text-xs cursor-pointer transition-all active:scale-95 text-center"
              >
                {loadingProgression ? "Mapping Theme..." : "Trace Progressive Revelation"}
              </button>
            </div>
          </form>

          {loadingProgression && (
            <div className="py-24 text-center space-y-3 bg-[#0a0a0a]/50 border border-white/5 rounded-xl">
              <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="font-serif text-gray-200 text-sm">Mapping Covenants & Typology Bridges...</p>
            </div>
          )}

          {progressionReport && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 select-text">
              <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-xl space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {renderSimpleMarkdown(progressionReport)}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
