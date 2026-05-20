import React, { useState, useEffect, useRef } from "react";
import { 
  Book, 
  Search, 
  Sparkles, 
  Layers, 
  BookOpen, 
  Feather, 
  Clock, 
  Users, 
  Scale, 
  Database, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  Terminal, 
  Compass, 
  HelpCircle,
  X,
  MessageSquare,
  Import,
  Bookmark
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ScriptureWorkspace from "./components/ScriptureWorkspace";
import TheologicalExplorer from "./components/TheologicalExplorer";
import SermonPrepDesk from "./components/SermonPrepDesk";
import RevelationNotebook from "./components/RevelationNotebook";
import CommentaryComparer from "./components/CommentaryComparer";
import DeepTopicalTeaching from "./components/DeepTopicalTeaching";
import { CuratedVerse, ServerConfig } from "./types";

interface ChatMessage {
  sender: "user" | "scholar";
  text: string;
  matchedVerses?: string[];
  timestamp: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"workspace" | "explorer" | "sermons" | "notebook" | "comparison" | "teaching">("workspace");
  const [activeVerse, setActiveVerse] = useState<CuratedVerse | null>(null);
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  
  // Hybrid Semantic Search Results state (local embedding matches + deep RAG synthesis)
  const [searchResults, setSearchResults] = useState<{
    query: string;
    localMatches: CuratedVerse[];
    scholarlySynthesis: string;
    anchoringCovenants: string[];
  } | null>(null);
  
  // Chat Sidebar States
  const [chatOpen, setChatOpen] = useState(true);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      sender: "scholar",
      text: "Greetings, scholar. I am your Theological Intelligence advisor. I operate neutrally across covenant transitions, original languages, and classic systematic commentaries (John Gill, Matthew Henry, Adam Clarke). Ask me any deep biblical, theological, or sermon preparation inquiries.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Server health config
  const [serverConfig, setServerConfig] = useState<ServerConfig | null>(null);

  // Load server status & initial baseline verse
  useEffect(() => {
    fetch("/api/config")
      .then(res => res.json())
      .then(data => setServerConfig(data))
      .catch(err => console.error("Error fetching config:", err));

    // Initially load Romans 8:1 as default anchor text
    handleSearchVerse("Romans 8:1");
  }, []);

  // Scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading, chatOpen]);

  const isVerseQuery = (q: string): boolean => {
    const cleaned = q.trim().toLowerCase();
    // A simple regex that matches Book name followed by chapter (e.g., "Genesis 1" or "1 John 2")
    const hasBookAndChapter = /^\d?\s?[a-zA-Z\s\.]+?\s\d+/.test(cleaned);
    return hasBookAndChapter && cleaned.length < 25;
  };

  const handleSearchVerse = async (reference: string) => {
    setLoadingVerse(true);
    setApiError(null);
    setSearchResults(null);

    try {
      if (!isVerseQuery(reference)) {
        // Execute dynamic semantic vector search
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: reference, searchType: "workspace_search" })
        });
        const data = await res.json();
        if (res.ok) {
          setSearchResults({
            query: reference,
            localMatches: data.localMatches || [],
            scholarlySynthesis: data.scholarlySynthesis || "",
            anchoringCovenants: data.anchoringCovenants || []
          });
          if (data.localMatches && data.localMatches.length > 0) {
            setActiveVerse(data.localMatches[0]);
          }
        } else {
          setApiError(data.error || "Failed to execute semantic AI search query.");
        }
      } else {
        // Standard coordinate lookup
        const res = await fetch(`/api/verse?ref=${encodeURIComponent(reference)}`);
        const data = await res.json();
        if (res.ok && data.data) {
          setActiveVerse(data.data);
          // Refresh configuration metrics
          fetch("/api/config")
            .then(r => r.json())
            .then(cfg => setServerConfig(cfg));
        } else {
          setApiError(data.error || "Failed to retrieve theological scripture coordinates.");
        }
      }
    } catch (err: any) {
      setApiError(err.message || "Failed to communicate with local full-stack server.");
    } finally {
      setLoadingVerse(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const messageText = customText || chatInput;
    if (!messageText.trim()) return;

    if (!customText) setChatInput("");

    // Append user message
    const userMsg: ChatMessage = {
      sender: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: messageText, searchType: "assistant" })
      });
      const data = await res.json();
      
      const matchedRefNames = data.localMatches ? data.localMatches.map((m: any) => m.reference) : [];
      
      const scholarMsg: ChatMessage = {
        sender: "scholar",
        text: data.scholarlySynthesis || "My search system is currently undergoing maintenance. Please verify backend state.",
        matchedVerses: matchedRefNames.slice(0, 3),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setChatMessages(prev => [...prev, scholarMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        sender: "scholar",
        text: `Theological Intelligence Engine exception: ${err.message || "Interruption on core vector network."}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  const loadPromptInChat = (promptText: string) => {
    handleSendMessage(undefined, promptText);
  };

  // Simple Markdown translation in chat bubbles
  const renderChatText = (text: string) => {
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###")) {
        return <h6 key={idx} className="text-xs font-serif font-bold text-amber-400 mt-2 mb-1">{trimmed.slice(3).replace(/\*/g, "")}</h6>;
      }
      if (trimmed.startsWith("##")) {
        return <h5 key={idx} className="text-xs font-serif font-bold text-slate-100 mt-3 mb-1.5 border-b border-slate-800 pb-0.5">{trimmed.slice(2).replace(/\*/g, "")}</h5>;
      }
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        return <li key={idx} className="text-xs text-slate-300 ml-3 list-disc marker:text-amber-500 py-0.5">{formatBold(trimmed.slice(1).trim())}</li>;
      }
      if (trimmed === "") return <div key={idx} className="h-1.5" />;
      return <p key={idx} className="text-xs text-slate-300 leading-relaxed mb-1">{formatBold(trimmed)}</p>;
    });
  };

  const formatBold = (str: string) => {
    const parts = str.split(/\*\*([^*]+)\*\*/g);
    if (parts.length === 1) return str;
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-amber-300">{part}</strong> : part);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 flex flex-col font-sans select-none" id="theologia-app">
      {/* 1. TOP GLOBAL SHELF PANEL */}
      <header className="bg-[#111] border-b border-white/10 px-6 py-3 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-600/20 border border-amber-600/40 rounded flex items-center justify-center text-amber-500 font-serif font-bold text-xl">
            Ω
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-widest uppercase text-gray-400 flex items-center gap-1.5">
              THEOLOGIA
              <span className="text-[10px] uppercase tracking-widest bg-amber-650/10 text-amber-500 border border-amber-600/20 py-0.5 px-2 rounded-full font-mono font-semibold">
                Intelligence Studio
              </span>
            </h1>
            <p className="text-[10.5px] text-gray-500 font-sans leading-none mt-0.5">Advanced Biblical Research Homiletics System</p>
          </div>
        </div>

        {/* Global indicators */}
        <div className="flex items-center gap-3">
          {serverConfig && (
            <div className="hidden sm:flex items-center gap-3.5 text-xs text-gray-400 bg-white/5 py-1.5 px-4 rounded-xl border border-white/10 font-mono">
              <span className="flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-amber-500" />
                Index Size: <strong className="text-gray-200">{serverConfig.databaseSize} passages</strong>
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/10"></span>
              <span className="flex items-center gap-1">
                <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                Notebooks: <strong className="text-gray-200">{serverConfig.userJournalsCount} entries</strong>
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/10"></span>
              <span className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${serverConfig.hasApiKey ? "bg-green-500" : "bg-red-500 animate-pulse"}`}></span>
                AI Connection: <strong className="text-gray-200">{serverConfig.hasApiKey ? "Gemini-3.5" : "No Secret Key"}</strong>
              </span>
            </div>
          )}
          
          {/* Collapse toggle scholar chat */}
          <button 
            onClick={() => setChatOpen(!chatOpen)}
            className="p-1.5 bg-[#0a0a0a] hover:bg-white/5 rounded-lg text-gray-350 border border-white/10 flex items-center gap-1 text-xs font-sans font-semibold transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-amber-500" />
            {chatOpen ? "Hide Pinboard" : "Show Assistant"}
          </button>
        </div>
      </header>
      {/* 2. DOCK APPLICATION BODY */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT COMPASS CONTAINER WORKSPACE */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-[#0a0a0a]">
          
          {/* MAIN INTERNAL LEFT COLUMN CONTROLLER BAR */}
          <nav className="bg-[#0d0d0d] border-r border-white/10 w-full md:w-56 shrink-0 flex flex-row md:flex-col justify-start md:space-y-1.5 p-3 gap-1 md:gap-0 select-none">
            
            <button
              onClick={() => setActiveTab("workspace")}
              className={`w-full text-left font-sans py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 border transition-all cursor-pointer ${
                activeTab === "workspace"
                  ? "bg-amber-600/10 text-amber-500 border-amber-600/30 font-bold shadow-sm shadow-amber-900/10"
                  : "bg-transparent border-transparent text-gray-400 hover:text-gray-205 hover:bg-white/5"
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Scripture parallel</span>
            </button>
            <button
              onClick={() => setActiveTab("comparison")}
              className={`w-full text-left font-sans py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 border transition-all cursor-pointer ${
                activeTab === "comparison"
                  ? "bg-amber-600/10 text-amber-500 border-amber-600/30 font-bold shadow-sm shadow-amber-900/10"
                  : "bg-transparent border-transparent text-gray-400 hover:text-gray-205 hover:bg-white/5"
              }`}
            >
              <Scale className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Commentary comparison</span>
            </button>
            <button
              onClick={() => setActiveTab("explorer")}
              className={`w-full text-left font-sans py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 border transition-all cursor-pointer ${
                activeTab === "explorer"
                  ? "bg-amber-600/10 text-amber-500 border-amber-600/30 font-bold shadow-sm shadow-amber-900/10"
                  : "bg-transparent border-transparent text-gray-400 hover:text-gray-205 hover:bg-white/5"
              }`}
            >
              <Compass className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Theology Explorer</span>
            </button>
            <button
              onClick={() => setActiveTab("teaching")}
              className={`w-full text-left font-sans py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 border transition-all cursor-pointer ${
                activeTab === "teaching"
                  ? "bg-amber-600/10 text-amber-500 border-amber-600/30 font-bold shadow-sm shadow-amber-900/10"
                  : "bg-transparent border-transparent text-gray-400 hover:text-gray-205 hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Topical studies</span>
            </button>
            <button
              onClick={() => setActiveTab("sermons")}
              className={`w-full text-left font-sans py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 border transition-all cursor-pointer ${
                activeTab === "sermons"
                  ? "bg-amber-600/10 text-amber-500 border-amber-600/30 font-bold shadow-sm shadow-amber-900/10"
                  : "bg-transparent border-transparent text-gray-400 hover:text-gray-205 hover:bg-white/5"
              }`}
            >
              <Feather className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Sermon Prep Desk</span>
            </button>
            <button
              onClick={() => setActiveTab("notebook")}
              className={`w-full text-left font-sans py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 border transition-all cursor-pointer ${
                activeTab === "notebook"
                  ? "bg-amber-600/10 text-amber-500 border-amber-600/30 font-bold shadow-sm shadow-amber-900/10"
                  : "bg-transparent border-transparent text-gray-400 hover:text-gray-205 hover:bg-white/5"
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Revelation notebook</span>
            </button>

            <div className="hidden md:block pt-6 border-t border-white/5 mt-6 px-3">
              <span className="text-[9px] uppercase tracking-widest text-gray-500 font-mono font-bold block mb-2">Predefined Guidelines</span>
              <p className="text-[10px] text-gray-500 leading-normal font-sans">
                This platform matches rigorous doctrinal boundaries neutrally, avoiding extreme prosperity schemas or direct prophecy claims.
              </p>
            </div>
          </nav>

          {/* MASTER VIEW SCROLLER */}
          <main className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              {activeTab === "workspace" && (
                <ScriptureWorkspace 
                  activeVerse={activeVerse}
                  isLoading={loadingVerse}
                  apiError={apiError}
                  onSearchVerse={handleSearchVerse}
                  onSendToAssistant={loadPromptInChat}
                  searchResults={searchResults}
                  onClearSearchResults={() => setSearchResults(null)}
                  onOpenComparisonMode={() => setActiveTab("comparison")}
                />
              )}
              {activeTab === "comparison" && (
                <CommentaryComparer 
                  activeVerse={activeVerse}
                  onSearchVerse={handleSearchVerse}
                  onSendToAssistant={loadPromptInChat}
                />
              )}
              {activeTab === "explorer" && (
                <TheologicalExplorer 
                  onSendToAssistant={loadPromptInChat}
                  onSearchVerse={handleSearchVerse}
                />
              )}
              {activeTab === "teaching" && (
                <DeepTopicalTeaching 
                  onSendToAssistant={loadPromptInChat}
                  onSearchVerse={handleSearchVerse}
                />
              )}
              {activeTab === "sermons" && (
                <SermonPrepDesk 
                  onSendToAssistant={loadPromptInChat}
                />
              )}
              {activeTab === "notebook" && (
                <RevelationNotebook 
                  onSendToAssistant={loadPromptInChat}
                  onSearchVerse={handleSearchVerse}
                />
              )}
            </AnimatePresence>
          </main>
        </div>
        {/* RIGHT COLLAPSIBLE EXPERT AI CHAT ADVISOR */}
        <AnimatePresence>
          {chatOpen && (
            <motion.aside 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 380, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-[#0d0d0d] border-l border-white/10 w-96 shrink-0 flex flex-col overflow-hidden shadow-2xl"
              id="theological-chat-sidebar"
            >
              {/* Header */}
              <div className="bg-[#111] p-4 border-b border-white/10 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                  <div>
                    <h3 className="text-xs font-serif font-bold text-gray-200 tracking-wide uppercase">Theological Scholar Chat</h3>
                    <p className="text-[10px] text-gray-400 font-sans leading-none mt-0.5">Anchored exegesis RAG engine</p>
                  </div>
                </div>
                <button 
                  onClick={() => setChatOpen(false)}
                  className="p-1 hover:bg-white/5 rounded text-gray-400 hover:text-gray-200 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages Frame */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.map((msg, idx) => (
                  <div 
                    key={idx}
                    className={`flex flex-col max-w-[90%] select-text ${
                      msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <span className="text-[9px] text-gray-500 mb-0.5 font-mono">{msg.timestamp}</span>
                    <div className={`p-3 rounded-xl border leading-relaxed shadow-sm text-xs ${
                      msg.sender === "user"
                        ? "bg-amber-600/10 border-amber-600/30 text-amber-400 font-medium rounded-tr-none"
                        : "bg-[#111] border-white/10 text-gray-300 rounded-tl-none"
                    }`}>
                      {msg.sender === "user" ? (
                        <p>{msg.text}</p>
                      ) : (
                        <div className="space-y-1.5 font-sans">
                           {renderChatText(msg.text)}
                        </div>
                      )}

                      {/* Matching verses clickable chips links */}
                      {msg.matchedVerses && msg.matchedVerses.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-white/5 flex flex-wrap gap-1 items-center">
                          <span className="text-[9px] text-gray-500 font-sans uppercase">Related verse:</span>
                          {msg.matchedVerses.map(vRef => (
                            <button
                              key={vRef}
                              onClick={() => {
                                handleSearchVerse(vRef);
                                setActiveTab("workspace");
                              }}
                              className="text-[10px] font-mono font-semibold bg-amber-500/10 hover:bg-amber-500/15 text-amber-400 py-0.5 px-2 rounded border border-amber-500/15 transition cursor-pointer select-none"
                            >
                              {vRef}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="mr-auto max-w-[80%] flex items-center gap-2 p-3 bg-[#111] border border-white/5 rounded-xl rounded-tl-none text-xs text-gray-450 animate-pulse">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                    </span>
                    <span>Exploring historical codes and covenants...</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Suggestions shortcuts grid */}
              <div className="bg-[#111]/30 p-3 border-t border-white/10 shrink-0 space-y-1.5">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest font-mono block">Theological queries benches</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button 
                    onClick={() => loadPromptInChat("Explain covenant progress from Old Covenant shadows to New Covenant acquittal deeply.")}
                    className="bg-[#0a0a0a] hover:bg-white/5 border border-white/10 text-[10px] text-gray-300 p-2 rounded text-left leading-snug cursor-pointer font-sans transition-all"
                  >
                    Covenant progression
                  </button>
                  <button 
                    onClick={() => loadPromptInChat("What is 'Righteousness by Faith' versus 'Commandment Works'? Write a comparative table.")}
                    className="bg-[#0a0a0a] hover:bg-white/5 border border-white/10 text-[10px] text-gray-300 p-2 rounded text-left leading-snug cursor-pointer font-sans transition-all"
                  >
                    Righteousness vs Works
                  </button>
                  <button 
                    onClick={() => loadPromptInChat("How is the physical tabernacle of wilderness a shadow of Christ's body and new creation assemblies?")}
                    className="bg-[#0a0a0a] hover:bg-white/5 border border-white/10 text-[10px] text-gray-300 p-2 rounded text-left leading-snug cursor-pointer font-sans transition-all"
                  >
                    Wilderness Tabernacle type
                  </button>
                  <button 
                    onClick={() => loadPromptInChat("Provide a multi-denominational outline comparing Pentecostal/Faith and Reformed views on the Holy Spirit's guidance.")}
                    className="bg-[#0a0a0a] hover:bg-white/5 border border-white/10 text-[10px] text-gray-300 p-2 rounded text-left leading-snug cursor-pointer font-sans transition-all"
                  >
                    Spirit Guidance comparison
                  </button>
                </div>
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="bg-[#111] p-3 border-t border-white/10 shrink-0 flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a scholarly question..."
                  className="flex-1 bg-[#0a0a0a] border border-white/10 focus:border-amber-600/50 rounded-lg text-xs py-2 px-3 text-gray-200 placeholder-gray-500 focus:outline-none transition-all"
                />
                <button 
                  type="submit" 
                  disabled={chatLoading}
                  className="bg-amber-600/20 border border-amber-600/45 hover:bg-amber-600/30 text-amber-500 p-2 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
