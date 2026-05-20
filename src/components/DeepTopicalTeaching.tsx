import React, { useState, useEffect } from "react";
import { 
  Search, 
  Sparkles, 
  Printer, 
  Copy, 
  Check, 
  BookOpen, 
  History, 
  HelpCircle, 
  CheckCircle2, 
  Loader2, 
  PenTool, 
  ArrowRight,
  Bookmark
} from "lucide-react";
import { motion } from "motion/react";

interface DeepTopicalTeachingProps {
  onSendToAssistant: (prompt: string) => void;
  onSearchVerse: (reference: string) => void;
}

const POPULAR_TOPICS = [
  "Justification by Faith alone",
  "The Sovereignty of God and Human Responsibility",
  "Old Covenant Shadows vs New Covenant Substance",
  "The Biblical Theology of Temple and Priesthood",
  "Grace, Law, and Christian Liberty",
  "The Indwelling and Gifts of the Holy Spirit (Pneumatology)",
  "Substitutionary Atonement in Isaiah 53 and Hebrews",
  "The Kingdom of God: Already but Not Yet",
  "Election, Calling, and Golden Chain of Redemption"
];

export default function DeepTopicalTeaching({
  onSendToAssistant,
  onSearchVerse
}: DeepTopicalTeachingProps) {
  const [searchTopic, setSearchTopic] = useState("");
  const [teaching, setTeaching] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [selectedHistory, setSelectedHistory] = useState<string | null>(null);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theologia_teaching_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
      }
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  }, []);

  const saveHistory = (newTopic: string) => {
    try {
      const updatedHistory = [
        newTopic,
        ...history.filter(h => h.toLowerCase() !== newTopic.toLowerCase())
      ].slice(0, 8); // Keep last 8 searches
      setHistory(updatedHistory);
      localStorage.setItem("theologia_teaching_history", JSON.stringify(updatedHistory));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSearch = async (topicToSearch: string) => {
    if (!topicToSearch.trim()) return;
    setLoading(true);
    setError(null);
    setTeaching(null);
    setSelectedHistory(topicToSearch);

    try {
      const res = await fetch("/api/topical-teaching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topicToSearch })
      });

      const data = await res.json();
      if (res.ok && data.teaching) {
        setTeaching(data.teaching);
        saveHistory(topicToSearch);
      } else {
        setError(data.error || "Failed to generate deep theological teaching. Please refine your query.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Network interruption. Ensure database or API connection is stable.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!teaching) return;
    navigator.clipboard.writeText(teaching);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    if (!teaching) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Theological Studio Study Guide: ${selectedHistory}</title>
          <style>
            body { font-family: 'Georgia', serif; line-height: 1.6; padding: 40px; color: #222; max-width: 800px; margin: 0 auto; }
            h1 { font-size: 28px; border-bottom: 2px solid #b45309; pb: 10px; color: #111; }
            h2 { font-size: 20px; color: #b45309; margin-top: 30px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
            h3 { font-size: 16px; color: #444; }
            p { font-size: 14px; text-align: justify; }
            li { font-size: 14px; margin-bottom: 5px; }
            blockquote { border-left: 3px solid #b45309; padding-left: 15px; margin-left: 10px; font-style: italic; color: #555; }
            .header-info { font-family: 'Helvetica', sans-serif; font-size: 11px; color: #666; margin-bottom: 30px; text-transform: uppercase; letter-spacing: 1px; }
          </style>
        </head>
        <body>
          <div class="header-info">Theologia Systemic Studio // Theological Dossier</div>
          <h1>Systematic Topical Exposition</h1>
          <div style="white-space: pre-wrap;">${teaching.replace(/#+\s/g, "")}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // Clickable scripture builder
  const renderExpositionMarkdown = (text: string) => {
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      
      // Header Level 1
      if (trimmed.startsWith("# ")) {
        return (
          <h2 key={idx} className="text-xl md:text-2xl font-serif font-black text-amber-500 border-b border-white/10 pb-2 mt-8 mb-4">
            {trimmed.slice(2).replace(/\*/g, "")}
          </h2>
        );
      }

      // Header Level 2
      if (trimmed.startsWith("## ")) {
        return (
          <h3 key={idx} className="text-base md:text-lg font-serif font-bold text-gray-150 border-b border-white/5 pb-1 mt-6 mb-3 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-amber-500 rounded-sm"></span>
            {trimmed.slice(3).replace(/\*/g, "")}
          </h3>
        );
      }

      // Header Level 3
      if (trimmed.startsWith("### ")) {
        return (
          <h4 key={idx} className="text-xs md:text-sm font-semibold text-amber-400 mt-4 mb-2 uppercase tracking-wider font-mono">
            {trimmed.slice(4).replace(/\*/g, "")}
          </h4>
        );
      }

      // Blockquotes
      if (trimmed.startsWith(">")) {
        return (
          <blockquote key={idx} className="border-l-2 border-amber-500/45 pl-4 py-1 italic text-slate-300 my-3 bg-white/5 pr-3 rounded-r-lg text-xs md:text-sm">
            {parseScripturesInText(trimmed.slice(1).trim())}
          </blockquote>
        );
      }

      // List Items
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        return (
          <li key={idx} className="text-xs md:text-sm text-slate-300 ml-5 list-disc py-1 marker:text-amber-500 leading-relaxed font-light">
            {parseScripturesInText(trimmed.slice(1).trim())}
          </li>
        );
      }

      // Number lines
      if (/^\d+\./.test(trimmed)) {
        const dotIndex = trimmed.indexOf(".");
        const count = trimmed.slice(0, dotIndex + 1);
        const content = trimmed.slice(dotIndex + 1).trim();
        return (
          <p key={idx} className="text-xs md:text-sm text-slate-300 ml-5 py-1 leading-relaxed font-light">
            <span className="font-semibold text-amber-500 font-mono mr-1.5">{count}</span>
            {parseScripturesInText(content)}
          </p>
        );
      }

      // Empty Lines
      if (trimmed === "") {
        return <div key={idx} className="h-3.5" />;
      }

      // Normal paragraph
      return (
        <p key={idx} className="text-xs md:text-sm text-slate-350 leading-relaxed font-sans font-light mb-3 select-text">
          {parseScripturesInText(trimmed)}
        </p>
      );
    });
  };

  // Helper function to extract and convert things that look like scriptures into clickable links
  const parseScripturesInText = (text: string) => {
    // Regex matching structures like "Romans 8:1", "Genesis 1:1-3", "2 Timothy 3:16", "Romans 3:20-28", "Hebrews 10:19-25", "1 Peter 2:9"
    const scripturePattern = /\b((?:[123]\s+)?[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(\d+):(\d+)(?:-(\d+))?\b/g;

    const parts = [];
    let lastIndex = 0;
    let match;

    // First replace standard markdown double bold with highlighted text
    // E.g. **Grace**
    // We can do standard matching
    while ((match = scripturePattern.exec(text)) !== null) {
      const matchIndex = match.index;
      
      if (matchIndex > lastIndex) {
        parts.push(...renderBoldFormatting(text.substring(lastIndex, matchIndex)));
      }

      const fullReference = match[0];
      parts.push(
        <span
          key={`scrip_${matchIndex}`}
          onClick={() => onSearchVerse(fullReference)}
          className="text-amber-500 hover:text-amber-400 font-serif font-bold underline decoration-amber-500/30 hover:decoration-amber-400 select-none cursor-pointer transition py-0.5 px-1 bg-amber-500/5 rounded hover:bg-amber-500/10 inline-block text-[11px] md:text-xs"
          title={`Click to load ${fullReference} parallel in Workspace`}
        >
          {fullReference}
        </span>
      );

      lastIndex = scripturePattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(...renderBoldFormatting(text.substring(lastIndex)));
    }

    return parts;
  };

  const renderBoldFormatting = (str: string) => {
    const boldParts = str.split(/\*\*([^*]+)\*\*/g);
    if (boldParts.length === 1) return [str];
    return boldParts.map((part, index) => 
      index % 2 === 1 ? <strong key={`bold_${index}`} className="font-bold text-gray-200">{part}</strong> : part
    );
  };

  return (
    <div className="space-y-6" id="topical-teaching-root">
      {/* Intro header panel */}
      <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/10 text-amber-500 text-[10px] font-mono border border-amber-500/20 px-2 py-0.5 rounded-full uppercase font-bold">
              Intelligence Engine
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-white/15"></span>
            <span className="text-[10px] text-gray-500 font-mono">1000 - 1500 words systematic guide booklet</span>
          </div>
          <h2 className="text-xl font-serif text-gray-200 font-bold flex items-center gap-2">
            <BookOpen className="text-amber-500 w-5 h-5" />
            Systematic Topical Studies Desk
          </h2>
          <p className="text-xs text-gray-400 max-w-2xl font-sans">
            Conduct exhaustive, university-quality searching on complex biblical subjects. Our server utilizes deep theological parameters to map covenants, historical scholarship epochs, parse original language concepts, and generate custom-tailored pastoral homilies.
          </p>
        </div>

        {teaching && (
          <div className="flex gap-2 shrink-0">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-[#0a0a0a] hover:bg-white/5 border border-white/10 rounded-lg text-xs font-sans text-gray-300 flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Copy deep teaching to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-amber-500" />
                  Copy Text
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-[#0a0a0a] hover:bg-white/5 border border-white/10 rounded-lg text-xs font-sans text-gray-300 flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Print Theological Dossier"
            >
              <Printer className="w-3.5 h-3.5 text-amber-500" />
              Print Study
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Search Sidebar Column */}
        <div className="lg:col-span-1 space-y-5">
          {/* Main search card */}
          <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 space-y-3 shadow-md">
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500 font-mono block mb-1.5">
                Search Bible Subjects
              </label>
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSearch(searchTopic); }}
                className="relative"
              >
                <input
                  type="text"
                  value={searchTopic}
                  onChange={(e) => setSearchTopic(e.target.value)}
                  placeholder="e.g. Sanctification, Divine Sovereignty, The Covenant..."
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg py-2 pl-3 pr-9 text-xs text-gray-200 placeholder-gray-550 focus:outline-none focus:border-amber-600/50"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-1 text-gray-450 hover:text-amber-500 p-1.5 py-1 rounded transition-colors"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            {/* Quick pre-filled ideas */}
            <div className="space-y-2">
              <span className="text-[9px] uppercase tracking-widest text-gray-500 font-bold block mt-1 font-mono">
                Suggested Semitics
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                {POPULAR_TOPICS.map((topic, i) => (
                  <button
                    key={i}
                    onClick={() => { setSearchTopic(topic); handleSearch(topic); }}
                    className="text-[10px] bg-[#0a0a0a] text-gray-300 hover:text-amber-450 hover:bg-amber-600/5 hover:border-amber-600/30 border border-white/5 rounded px-2 py-1 transition text-left leading-normal cursor-pointer w-full truncate"
                  >
                    🚀 {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Search history cache */}
          {history.length > 0 && (
            <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 space-y-3 shadow-md">
              <div className="flex items-center gap-1">
                <History className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono">
                  Study Log History
                </span>
              </div>
              <div className="space-y-1">
                {history.map((hist, i) => (
                  <button
                    key={i}
                    onClick={() => { setSearchTopic(hist); handleSearch(hist); }}
                    className={`w-full text-left text-xs p-2 rounded hover:bg-white/5 border border-transparent transition cursor-pointer flex justify-between items-center ${
                      selectedHistory?.toLowerCase() === hist.toLowerCase()
                        ? "text-amber-550 bg-white/5 border-white/5"
                        : "text-gray-455"
                    }`}
                  >
                    <span className="truncate">{hist}</span>
                    <ArrowRight className="w-3 h-3 text-amber-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Side explanatory alert card */}
          <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 space-y-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 font-bold uppercase text-amber-500 font-mono tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-amber-500" />
              Interconnected Study
            </div>
            <p className="leading-relaxed">
              Any scriptures highlighted inside the teaching report are **fully interactive**. Clicking a scripture reference instantly loads it parallel in your main **Scripture Parallel Workspace** for verse-by-verse comparison.
            </p>
          </div>
        </div>

        {/* Right Active Teaching Panel */}
        <div className="lg:col-span-3 bg-[#0d0d0d] border border-white/10 rounded-xl p-5 md:p-7 shadow-lg relative min-h-[450px] flex flex-col">
          
          {/* Loading display */}
          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-center space-y-4">
              <Loader2 className="w-9 h-9 text-amber-500 animate-spin" />
              <div className="space-y-1.5">
                <p className="font-serif text-gray-200 text-lg">Compiling Systemic Dogmatic Exegesis</p>
                <p className="text-xs text-amber-500 animate-pulse font-mono uppercase tracking-wider">
                  Analyzing Patristics, Original Semitics, and Holy Covenant Developments...
                </p>
                <div className="max-w-md bg-[#0a0a0a] border border-white/5 p-3 rounded text-[11px] text-gray-450 italic font-sans leading-relaxed mt-4">
                  "Parsing original covenants from Genesis to Patmos, locating Reformation paradigms, and formulating critical scripture exegesis blocks."
                </div>
              </div>
            </div>
          )}

          {/* Error display */}
          {!loading && error && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-20 bg-red-650/5 border border-red-900/10 rounded-lg p-6 space-y-3">
              <div className="w-10 h-10 rounded-full bg-red-650/10 border border-red-600/20 flex items-center justify-center text-red-400 text-xl font-bold">!</div>
              <h3 className="font-serif text-lg font-bold text-gray-200">Theological Intel Exhaustion</h3>
              <p className="text-xs text-gray-400 max-w-sm">{error}</p>
              <button
                onClick={() => selectedHistory && handleSearch(selectedHistory)}
                className="mt-2 text-xs font-semibold uppercase text-amber-500 hover:text-amber-400 px-3 py-1 bg-white/5 border border-white/10 rounded cursor-pointer transition select-none"
              >
                Retry Request
              </button>
            </div>
          )}

          {/* Initial default view if empty */}
          {!loading && !error && !teaching && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-20 text-gray-500 space-y-4">
              <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <HelpCircle className="w-6 h-6 text-amber-500" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-gray-300 font-bold text-lg">Initiate Dynamic Study</h3>
                <p className="text-xs text-gray-450 max-w-lg font-sans">
                  Type any systematic theology term, biblical figure controversy, or redemptive covenant name in the sidebar search. Our Theological Intelligence Engine will draft a master-level dissertation on the target topic.
                </p>
              </div>

              {/* Grid of sample prompts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl mt-8 pt-4 border-t border-white/5">
                <div 
                  onClick={() => { setSearchTopic("Grace and Law"); handleSearch("Grace and Law"); }}
                  className="bg-[#0a0a0a] hover:bg-white/5 hover:border-amber-600/35 border border-white/10 p-3.5 rounded-lg text-left cursor-pointer transition-all space-y-1"
                >
                  <span className="text-[10px] font-mono text-amber-500 font-extrabold uppercase tracking-wide block">Systematic Theology</span>
                  <p className="text-xs font-serif font-bold text-gray-200">Grace, Law and Liberty</p>
                  <p className="text-[11px] text-gray-450 font-sans leading-normal">Examines how they align progressively across biblical dispensations.</p>
                </div>
                <div 
                  onClick={() => { setSearchTopic("Atonement"); handleSearch("Atonement"); }}
                  className="bg-[#0a0a0a] hover:bg-white/5 hover:border-amber-600/35 border border-white/10 p-3.5 rounded-lg text-left cursor-pointer transition-all space-y-1"
                >
                  <span className="text-[10px] font-mono text-amber-500 font-extrabold uppercase tracking-wide block">Soteriology Studies</span>
                  <p className="text-xs font-serif font-bold text-gray-200">Substitutionary Atonement</p>
                  <p className="text-[11px] text-gray-450 font-sans leading-normal">Tracing the sacrifice mechanism from Levitical lambs to Christ.</p>
                </div>
                <div 
                  onClick={() => { setSearchTopic("Pneumatology"); handleSearch("Pneumatology"); }}
                  className="bg-[#0a0a0a] hover:bg-white/5 hover:border-amber-600/35 border border-white/10 p-3.5 rounded-lg text-left cursor-pointer transition-all space-y-1"
                >
                  <span className="text-[10px] font-mono text-amber-500 font-extrabold uppercase tracking-wide block">Holy Spirit doctrine</span>
                  <p className="text-xs font-serif font-bold text-gray-200">Spirit Indwelling and Promise</p>
                  <p className="text-[11px] text-gray-450 font-sans leading-normal">How the Pentecost outpouring redefines New Covenant priesthood.</p>
                </div>
              </div>
            </div>
          )}

          {/* Teaching Report View */}
          {!loading && !error && teaching && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 space-y-6 flex flex-col justify-between">
              
              {/* Teaching paper text */}
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 border-b border-white/5 pb-6 text-justify">
                {renderExpositionMarkdown(teaching)}
              </div>

              {/* Quick actions for notebook/assistant integration at bottom */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400 bg-white/5 p-4 rounded-xl border border-white/10">
                <p className="font-sans flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  Theological study file successfully compiled and verified by Gemini.
                </p>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      onSendToAssistant(
                        `Store this compiled systematic Bible study topic "${selectedHistory}" in the Revelation Journal Notebook. Dossier details:\n${teaching}`
                      );
                    }}
                    className="flex-1 sm:flex-none text-[11px] font-sans font-semibold bg-amber-600/15 border border-amber-600/30 text-amber-400 hover:bg-amber-600/25 px-3 py-1.5 rounded-lg cursor-pointer transition flex items-center justify-center gap-1.5"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    Send to Study Assistant
                  </button>
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
