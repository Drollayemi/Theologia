import React, { useState, useEffect } from "react";
import { 
  Terminal, 
  Sparkles, 
  FileText, 
  Trash2, 
  ChevronRight, 
  Clock, 
  Download, 
  ArrowRight,
  ShieldCheck,
  Check,
  Users,
  Feather
} from "lucide-react";
import { motion } from "motion/react";
import { SermonDossier } from "../types";

interface SermonPrepDeskProps {
  onSendToAssistant: (prompt: string) => void;
}

export default function SermonPrepDesk({ onSendToAssistant }: SermonPrepDeskProps) {
  const [sermonTitle, setSermonTitle] = useState("Unlocking the Authority of the Believer");
  const [sermonType, setSermonType] = useState<"expository" | "topical" | "thematic" | "exposition">("topical");
  const [sermonScriptures, setSermonScriptures] = useState("Luke 10:19, Ephesians 2:6, Romans 5:17");
  const [preachingStyle, setPreachingStyle] = useState("Systematic Word & Identity (blending John MacArthur & Myles Munroe)");
  const [targetAudience, setTargetAudience] = useState("Believers seeking to walk in faith authority");
  const [seriesLength, setSeriesLength] = useState("single");

  const [loading, setLoading] = useState(false);
  const [activeSermon, setActiveSermon] = useState<SermonDossier | null>(null);
  const [savedSermons, setSavedSermons] = useState<SermonDossier[]>([]);
  const [copied, setCopied] = useState(false);

  // Load saved sermons on startup
  useEffect(() => {
    fetchSermons();
  }, []);

  const fetchSermons = async () => {
    try {
      const res = await fetch("/api/sermons");
      const data = await res.json();
      setSavedSermons(data);
      if (data.length > 0 && !activeSermon) {
        setActiveSermon(data[0]);
      }
    } catch (err) {
      console.error("Error loading sermons:", err);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/sermon-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: sermonTitle,
          type: sermonType,
          scriptures: sermonScriptures,
          preachingStyle,
          targetAudience,
          seriesLength
        })
      });
      const data = await res.json();
      if (data.success) {
        setActiveSermon(data.savedDossier);
        fetchSermons(); // reload list
      } else {
        alert("Homiletical workspace issue: " + (data.error || "Generation error."));
      }
    } catch (err: any) {
      alert("Network Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this sermon prep dossier?")) return;
    try {
      const res = await fetch(`/api/sermons/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setSavedSermons(prev => prev.filter(s => s.id !== id));
        if (activeSermon?.id === id) {
          setActiveSermon(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = () => {
    if (activeSermon) {
      navigator.clipboard.writeText(activeSermon.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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
        return <li key={idx} className="text-sm text-slate-300 ml-4 list-disc marker:text-amber-500 py-0.5">{formatBold(trimmed.slice(1).trim())}</li>;
      }
      if (/^\d+\./.test(trimmed)) {
        const index = trimmed.indexOf(".");
        const count = trimmed.slice(0, index + 1);
        return <p key={idx} className="text-sm text-slate-300 ml-4 py-0.5"><span className="font-semibold text-amber-400 font-mono mr-1">{count}</span> {formatBold(trimmed.slice(index + 1).trim())}</p>;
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
    <div id="sermon-prep-desk" className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* 1. Control Parameters Panel */}
      <div className="lg:col-span-1 bg-[#0d0d0d] border border-white/10 rounded-xl p-4 space-y-4 h-fit shadow-lg">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 pb-2 border-b border-white/5">
            <Feather className="w-4 h-4 text-amber-500" />
            Homiletic Lab
          </h3>
          <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
            Configure dynamic pulpit files. These dossiers generate structured expository outlines, Greek/Hebrew root sidebar breakdowns, illustrations, altar call architectures, and companion small group discussion curricula.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-gray-450 uppercase font-mono block">Sermon Main Title</label>
            <input 
              type="text" 
              value={sermonTitle} 
              onChange={(e) => setSermonTitle(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 text-xs text-gray-200 rounded p-1.5 focus:outline-none focus:border-amber-600/50 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-gray-455 uppercase font-mono block">Format Type</label>
              <select 
                value={sermonType} 
                onChange={(e: any) => setSermonType(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-white/10 text-xs text-gray-300 rounded p-1.5 cursor-pointer focus:outline-none focus:border-amber-600/50 transition-colors"
              >
                <option value="topical">Topical Sermon</option>
                <option value="expository">Expository Text</option>
                <option value="thematic">Thematic Studies</option>
                <option value="exposition">Verse-by-Verse</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-gray-455 uppercase font-mono block">Series Context</label>
              <select 
                value={seriesLength} 
                onChange={(e) => setSeriesLength(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-white/10 text-xs text-gray-300 rounded p-1.5 cursor-pointer focus:outline-none focus:border-amber-600/50 transition-colors"
              >
                <option value="single">Single Stand-alone</option>
                <option value="3">3-Part Course Series</option>
                <option value="5">5-Part Custom Course</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-gray-455 uppercase font-mono block">Scriptures (comma split)</label>
            <input 
              type="text" 
              value={sermonScriptures} 
              onChange={(e) => setSermonScriptures(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 text-xs text-gray-200 rounded p-1.5 font-mono focus:outline-none focus:border-amber-600/50 transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-gray-455 uppercase font-mono block">Preaching/Teacher Style</label>
            <input 
              type="text" 
              value={preachingStyle} 
              onChange={(e) => setPreachingStyle(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 text-xs text-gray-200 rounded p-1.5 focus:outline-none focus:border-amber-600/50 transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-gray-455 uppercase font-mono block">Target Congregation</label>
            <input 
              type="text" 
              value={targetAudience} 
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 text-xs text-gray-200 rounded p-1.5 focus:outline-none focus:border-amber-600/50 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600/20 border border-amber-600/55 text-amber-500 font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 mt-4"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            {loading ? "Constructing preaching dossier..." : "Formulate Sermon Outline"}
          </button>
        </form>

        {/* History / Directory */}
        <div className="border-t border-white/5 pt-3 space-y-2">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">My Pulpit Archives</span>
          <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
            {savedSermons.map(s => (
              <div 
                key={s.id}
                onClick={() => setActiveSermon(s)}
                className={`w-full text-left p-2 rounded border text-xs font-sans transition-all flex items-center justify-between cursor-pointer ${
                  activeSermon?.id === s.id
                    ? "bg-white/5 border-white/10 text-amber-500 font-medium"
                    : "bg-[#0a0a0a] border-transparent text-gray-305 hover:bg-white/5"
                }`}
              >
                <span className="truncate flex-1">{s.title}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}
                  className="p-1 hover:text-red-400 text-gray-500 transition-colors cursor-pointer"
                  title="Delete Outlines"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            {savedSermons.length === 0 && (
              <div className="text-[10px] text-gray-605 italic py-2 font-mono">Archive empty. Formulate a sermon on the grid above.</div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Reading Cabinet Display */}
      <div className="lg:col-span-3 bg-[#0d0d0d] border border-white/10 rounded-xl p-6 shadow-xl space-y-6">
        {loading && (
          <div className="py-28 text-center space-y-4 bg-[#0a0a0a]/50 border border-white/5 rounded-xl">
            <Terminal className="w-12 h-12 text-amber-500 animate-pulse mx-auto" />
            <h3 className="font-serif text-gray-250 text-xl font-bold">Unlocking Pulpit Exegesis Dossier</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
              Synthesizing foundational covenants, drafting detailed expository divisions, scripting moral illustrations, and formatting home-cell curriculum guides...
            </p>
          </div>
        )}

        {!loading && activeSermon && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4" id="active-sermon-display">
            {/* Outline metadata header */}
            <div className="border-b border-white/5 pb-4 flex justify-between items-start gap-4">
              <div>
                <span className="text-xs font-bold text-amber-500 uppercase font-mono tracking-widest flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Pulpit Preparation Dossier ({activeSermon.type})
                </span>
                <h2 className="text-2xl font-serif font-bold text-gray-100">{activeSermon.title}</h2>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="bg-[#0a0a0a] text-gray-400 text-[10px] border border-white/10 font-mono px-2 py-0.5 rounded">
                    Scriptures: {activeSermon.references.join(", ")}
                  </span>
                  <span className="bg-[#0a0a0a] text-gray-400 text-[10px] border border-white/10 px-2 py-0.5 rounded">
                    Homiletical Style: {activeSermon.style}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button 
                  onClick={copyToClipboard}
                  className="bg-[#0a0a0a] hover:bg-white/5 border border-white/10 text-gray-200 px-3 py-1.5 rounded-lg text-xs font-sans font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5 text-amber-500" />}
                  {copied ? "Copied" : "Copy Raw Markdown"}
                </button>
              </div>
            </div>

            {/* Structured readout */}
            <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-inner max-h-[620px] overflow-y-auto space-y-4 pr-3 select-text">
              {renderSimpleMarkdown(activeSermon.content)}
            </div>

            {/* Sync trigger to notebook */}
            <div className="bg-[#0a0a0a]/40 p-3.5 border border-white/10 rounded-xl flex items-center justify-between text-xs text-gray-400 gap-4">
              <span className="font-sans leading-relaxed text-gray-300">
                Would you like to expand any of the theological points, or draft scriptural study chains based on this dossier?
              </span>
              <button
                onClick={() => onSendToAssistant(`Help me build on the sermon dossier "${activeSermon.title}". Explicate point 2 with deeper Greek lexical roots and write 3 transitional narrative lines I can speak to the congregation.`)}
                className="bg-[#0d0d0d] border border-white/10 hover:bg-white/5 text-gray-200 py-1.5 px-3 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all"
              >
                Refine points via assistant
              </button>
            </div>
          </motion.div>
        )}

        {!loading && !activeSermon && (
          <div className="py-24 text-center border border-dashed border-white/10 bg-[#0d0d0d]/45 rounded-xl max-w-lg mx-auto p-6 shadow-inner">
            <Feather className="w-12 h-12 text-gray-650 mx-auto mb-3" />
            <h4 className="text-base font-serif font-semibold text-gray-305">Pulpit Dossier Empty</h4>
            <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1 mb-4 leading-normal">
              No active sermon prep file is selected. Type a title and anchor scriptures on the left menu parameters to compile highly formatted pulpit outlines.
            </p>
            <button
              onClick={() => {
                setSermonTitle("Righteousness and Covenant Acquittal");
                setSermonScriptures("Romans 3:24, Romans 5:1");
                setSermonType("expository");
              }}
              className="bg-[#0a0a0a] hover:bg-white/5 text-gray-300 text-xs font-semibold border border-white/10 py-1.5 px-4 rounded transition-colors cursor-pointer"
            >
              Benchmark: Covenant Justification
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
