import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { curatedVerses, curatedTopics, CuratedVerse } from "./server/bible-db.js";

// Initialize server config
const app = express();
const PORT = 3000;

app.use(express.json());

// File-based state paths
const USER_DATA_FILE = path.join(process.cwd(), "db_user_data.json");
const VERSE_CACHE_FILE = path.join(process.cwd(), "db_verse_cache.json");

// Helper to load JSON safely
function readJsonFile<T>(filePath: string, defaultValue: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data) as T;
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return defaultValue;
}

// Helper to write JSON safely
function writeJsonFile<T>(filePath: string, data: T): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
}

// Initial structure for user data
interface UserDb {
  journals: {
    id: string;
    title: string;
    verseReference: string;
    themeTags: string[];
    content: string;
    createdAt: string;
  }[];
  sermons: {
    id: string;
    title: string;
    type: "expository" | "topical" | "thematic" | "exposition";
    references: string[];
    style: string;
    content: string; // The generated series text
    createdAt: string;
  }[];
  studyChains: {
    id: string;
    name: string;
    verses: string[];
    notes: string;
  }[];
  imports: {
    id: string;
    title: string;
    originalName: string;
    content: string;
    indexedAt: string;
  }[];
  bookmarks?: {
    id: string;
    reference: string;
    book: string;
    translationText: string;
    theologySummary: string;
    bookmarkedAt: string;
  }[];
}

// Load databases
let userDb = readJsonFile<UserDb>(USER_DATA_FILE, {
  journals: [
    {
      id: "journal_1",
      title: "Covenant Freedom in Romans 8",
      verseReference: "Romans 8:1",
      themeTags: ["Grace", "Justification", "New Covenant"],
      content: "Acquittance is absolute. The law of the Spirit of life sets us free. Walking in Christ means stepping into co-royal identity, shedding legal anxiety.",
      createdAt: new Date().toISOString()
    }
  ],
  sermons: [],
  studyChains: [
    {
      id: "chain_1",
      name: "The Seed of the Woman to King Jesus",
      verses: ["Genesis 1:1", "John 1:1"],
      notes: "Tracing the Logos who created all things to his eventual incarnation as redeemer."
    }
  ],
  imports: [],
  bookmarks: []
});

// Ensure bookmarks array is initialized
userDb.bookmarks = userDb.bookmarks || [];

let verseCache = readJsonFile<Record<string, CuratedVerse>>(VERSE_CACHE_FILE, {});

// Local Vector Index Cache File Path
const VECTOR_CACHE_FILE = path.join(process.cwd(), "db_vector_cache.json");
let vectorCache = readJsonFile<Record<string, number[]>>(VECTOR_CACHE_FILE, {});

// Helper to compute a vector embedding of a string using gemini-embedding-2-preview
async function getEmbedding(text: string): Promise<number[]> {
  const ai = getAi();
  const res = await ai.models.embedContent({
    model: 'gemini-embedding-2-preview',
    contents: [text]
  });
  if (res.embeddings && res.embeddings.length > 0 && res.embeddings[0].values) {
    return res.embeddings[0].values;
  }
  throw new Error("Failed to extract embedding values.");
}

// Compute standard Cosine Similarity
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Dynamic lazy indexing on query so we NEVER miss newly cached or preloaded scriptures
async function ensureVectorIndex() {
  if (!process.env.GEMINI_API_KEY) {
    console.log("Offline mode or GEMINI_API_KEY missing - skipping semantic embedding indexing.");
    return;
  }
  
  const allVerses: CuratedVerse[] = [...curatedVerses, ...Object.values(verseCache)];
  let updated = false;

  for (const v of allVerses) {
    const key = v.id;
    if (!vectorCache[key]) {
      console.log(`Indexing verse semantically: ${v.reference}`);
      try {
        const docText = `
          ${v.reference} ${v.book} chapter ${v.chapter} verse ${v.verse}
          Translations: KJV: ${v.translations.KJV}. ESV: ${v.translations.ESV}. NASB: ${v.translations.NASB}.
          Covenant: ${v.covenant}.
          Theological core: ${v.theologicalCore}.
          Theme: ${v.progressiveTheme}.
          Literary context: ${v.literaryContext}.
          Original words: ${v.originalWords.map(w => `${w.englishWord} (${w.strongs}): meaning ${w.meaning}`).join("; ")}.
          Commentaries: ${v.commentaries.map(c => `${c.source}: ${c.text}`).join(" ")}
        `;
        
        const embedding = await getEmbedding(docText.trim());
        vectorCache[key] = embedding;
        updated = true;
      } catch (err) {
        console.error(`Failed to index verse ${v.reference} semantically:`, err);
      }
    }
  }

  if (updated) {
    writeJsonFile(VECTOR_CACHE_FILE, vectorCache);
    console.log(`Vector index stabilized and saved. Total indexed: ${Object.keys(vectorCache).length}`);
  }
}

// Merge curated preloaded verses into dynamic retrieval system
const getVerseByRef = (ref: string): CuratedVerse | null => {
  const normalized = ref.toLowerCase().trim().replace(/\s+/g, "");
  
  // 1. Check preloaded curated verses
  const matchedPreloaded = curatedVerses.find(
    v => v.reference.toLowerCase().replace(/\s+/g, "") === normalized ||
         v.id.toLowerCase() === normalized
  );
  if (matchedPreloaded) return matchedPreloaded;

  // 2. Check user dynamic cache
  const matchedCache = Object.values(verseCache).find(
    v => v.reference.toLowerCase().replace(/\s+/g, "") === normalized
  );
  if (matchedCache) return matchedCache;

  return null;
};

// Lazy initialization of Gemini API Client
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please add your credentials in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// ==========================================
// API ENDPOINTS (Placed FIRST)
// ==========================================

// 1. Server Configuration & Health Check
app.get("/api/config", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    databaseSize: curatedVerses.length + Object.keys(verseCache).length,
    userJournalsCount: userDb.journals.length,
    userSermonsCount: userDb.sermons.length,
    userImportsCount: userDb.imports.length,
    userBookmarksCount: (userDb.bookmarks || []).length,
    timelineRange: "Genesis (Creation) to Patmos (Revelation)"
  });
});

// 2. Get Single Verse with original languages, commentaries and covenants
app.get("/api/verse", async (req, res) => {
  const ref = req.query.ref as string;
  if (!ref) {
    return res.status(400).json({ error: "No verse reference query parameter ('ref') provided" });
  }

  try {
    // Check locally first
    const localMatch = getVerseByRef(ref);
    if (localMatch) {
      return res.json({ source: "local", data: localMatch });
    }

    // Dynamic enrichment via Server-side Gemini (RAG)
    const ai = getAi();
    console.log(`Verse "${ref}" not found in local DB. Performing context dynamic enrichment via Gemini API...`);

    const prompt = `You are a world-class Bible scholar and theologian fluent in Biblical Hebrew, Aramaic, and Koinē Greek. 
Do a deep textual breakdown of the verse or passage: "${ref}". 
Make absolute sure that the translations are completely accurate and the commentaries reflect historic theological perspectives carefully.

Return your response strictly in JSON format as defined below. Do not include markdown wrappers (such as \`\`\`json ... \`\`\`), output only raw, valid JSON text.

JSON Schema structure:
{
  "reference": "Official Reference (e.g., Ephesians 1:3)",
  "book": "Book Name",
  "chapter": 1,
  "verse": 3,
  "translations": {
    "KJV": "KJV Translation of the verse",
    "ESV": "ESV Translation of the verse (rely on actual scholarship)",
    "NASB": "NASB Translation of the verse"
  },
  "covenant": "Identify which covenant (Edenic, Noahic, Abrahamic, Mosaic, Davidic, New Covenant) this verse represents or develops and explain briefly",
  "timeline": "Approximate date range and historical setting of writing or action",
  "audience": "Primary historic audience receiving this text",
  "literaryContext": "Immediate narrative placement or argument flow in surrounding sections",
  "theologicalCore": "Core theological truth/argument asserted by this scripture",
  "originalWords": [
    {
      "englishWord": "English translated term",
      "strongs": "Strongs Index (e.g. G5485 for charis, H1254 for bara)",
      "original": "Greek or Hebrew text",
      "translit": "In English letters",
      "pronunciation": "Phonetic audio spelling",
      "meaning": "Brief, robust meaning of original term"
    }
  ],
  "crossReferences": [
    {
      "verse": "Scripture citation (e.g. Galatians 3:1)",
      "type": "one of: 'prophecy-fulfillment' | 'thematic' | 'typology' | 'covenant-parallel'",
      "description": "Explicate theological alignment"
    }
  ],
  "commentaries": [
    {
      "source": "John Gill Commentary",
      "leaning": "Calvinistic / Baptist Reformer",
      "historicalContext": "18th century strict scholastic theology",
      "text": "Provide John Gill's deep, theological interpretation for this verse in his signature systematic style.",
      "thematicPoints": ["Point 1", "Point 2"]
    },
    {
      "source": "Matthew Henry Commentary",
      "leaning": "Puritan / Nonconformist Protestant",
      "historicalContext": "17th century devotional commentary style",
      "text": "Provide Matthew Henry's typical spiritual commentary with practical directions.",
      "thematicPoints": ["Point 1", "Point 2"]
    },
    {
      "source": "Adam Clarke Commentary",
      "leaning": "Methodist / Arminian Scholar",
      "historicalContext": "19th century grammatical Wesleyan focus",
      "text": "Provide Adam Clarke's grammatical and lexical assessment of the verse, highlighting responsibility and holiness.",
      "thematicPoints": ["Point 1", "Point 2"]
    }
  ],
  "progressiveTheme": "Explain how this verse's central theme progressively develops across redemptive history (from shadows in Genesis to ultimate climax in Revelation)"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text.trim()) as CuratedVerse;
    
    // Validate unique key
    const cacheKey = parsedData.reference.toLowerCase().replace(/\s+/g, "");
    parsedData.id = parsedData.reference.replace(/[\s:]/g, "_");
    
    // Save to user dynamic cache
    verseCache[cacheKey] = parsedData;
    writeJsonFile(VERSE_CACHE_FILE, verseCache);

    return res.json({ source: "gemini-enriched", data: parsedData });
  } catch (err: any) {
    console.error("Failed to enrich verse:", err);
    res.status(500).json({
      error: err.message || "An error occurred while communicating with the Theological Intelligence Engine."
    });
  }
});

// 3. Smart Search & Retrieval (RAG Hybrid Engine with Advanced Semantic Search)
app.post("/api/search", async (req, res) => {
  const { query, searchType } = req.body;
  
  if (!query) {
    return res.status(400).json({ error: "Missing search 'query'" });
  }

  try {
    const allVerses: CuratedVerse[] = [...curatedVerses, ...Object.values(verseCache)];
    const isOfflineMode = !process.env.GEMINI_API_KEY;

    if (isOfflineMode) {
      // Offline fallback: Filter local matches via Simple Keyword scoring
      const searchTerms = query.toLowerCase().split(/\s+/);
      const scoredMatches = allVerses.map(v => {
        let score = 0;
        const fullText = `
          ${v.reference} ${v.book} ${v.translations.ESV} ${v.translations.KJV} ${v.translations.NASB}
          ${v.covenant} ${v.theologicalCore} ${v.progressiveTheme}
          ${v.originalWords.map(w => `${w.englishWord} ${w.strongs} ${w.translit} ${w.meaning}`).join(" ")}
          ${v.commentaries.map(c => `${c.source} ${c.text}`).join(" ")}
        `.toLowerCase();

        searchTerms.forEach(term => {
          if (fullText.includes(term)) score += 5;
          if (v.reference.toLowerCase().includes(term)) score += 50;
        });

        return { verse: v, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.verse);

      return res.json({
        source: "offline-indexer",
        localMatches: scoredMatches.slice(0, 5),
        scholarlySynthesis: "Offline Mode: Theological synthesis is limited. Please provide GEMINI_API_KEY in secrets to activate full Semantic Deep RAG and Contextual Interpretation synthesis.",
        anchoringCovenants: scoredMatches.length ? [scoredMatches[0].covenant] : []
      });
    }

    // 1. Double check that our scripture vector index is fully updated with current verses
    await ensureVectorIndex();

    // 2. Generate vector embedding for the query string
    let queryVector: number[] = [];
    try {
      queryVector = await getEmbedding(query);
    } catch (eEmbed) {
      console.error("Query embedding failed. Relying on hybrid scoring:", eEmbed);
    }

    let scoredMatches: CuratedVerse[] = [];

    if (queryVector.length > 0) {
      // 3. Standard local high-dimensional vector search using cosine similarity
      const matchesWithSimilarity = allVerses.map(v => {
        const cachedVec = vectorCache[v.id];
        let score = 0;
        if (cachedVec) {
          score = cosineSimilarity(queryVector, cachedVec);
        } else {
          // Local fallback matching if specific verse vector wasn't indexed successfully
          const lowerQ = query.toLowerCase();
          const lowerRef = v.reference.toLowerCase();
          const lowerCore = v.theologicalCore.toLowerCase();
          if (lowerRef.includes(lowerQ)) score = 0.85;
          else if (lowerCore.includes(lowerQ)) score = 0.45;
        }
        return { verse: v, score };
      });

      // Filter and sort descending by semantic score
      scoredMatches = matchesWithSimilarity
        .filter(item => item.score > 0.15) // small threshold to remove zero match noise
        .sort((a, b) => b.score - a.score)
        .map(item => item.verse);
    } else {
      // Fallback keyword retrieval if embedding retrieval is down
      const searchTerms = query.toLowerCase().split(/\s+/);
      scoredMatches = allVerses.map(v => {
        let score = 0;
        const fullText = `
          ${v.reference} ${v.book} ${v.translations.ESV} ${v.translations.KJV} ${v.translations.NASB}
          ${v.covenant} ${v.theologicalCore} ${v.progressiveTheme}
          ${v.originalWords.map(w => `${w.englishWord} ${w.strongs} ${w.translit} ${w.meaning}`).join(" ")}
          ${v.commentaries.map(c => `${c.source} ${c.text}`).join(" ")}
        `.toLowerCase();

        searchTerms.forEach(term => {
          if (fullText.includes(term)) score += 5;
          if (v.reference.toLowerCase().includes(term)) score += 50;
        });

        return { verse: v, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.verse);
    }

    // Prepare context from semantic matches for the RAG chain (top 3)
    const topMatchesForRAG = scoredMatches.slice(0, 3);
    const ragContext = topMatchesForRAG.map(m => `
Reference: ${m.reference}
KJV: ${m.translations.KJV}
ESV: ${m.translations.ESV}
Covenant Connection: ${m.covenant}
Theological Core: ${m.theologicalCore}
    `).join("\n---\n");

    const prompt = `You are an expert biblical theologian and semantic scholar. 
The user was searching for: "${query}" (Type: ${searchType || "General theological exploration"}).
We have done a local semantic vector retrieval and found these direct scripture anchors:
${ragContext || "None directly cached in immediate memory."}

Write a structured, academic, and highly polished Theological Synthesis of the search query in beautiful Markdown formatting.
Your analysis must strictly follow these rules:
1. Synthesize the theology of this topic, bridging Old Covenant shadows (typology, prophecies) and New Covenant fulfillment.
2. Formulate a summary from multiple theological perspective streams (Reformers, Arminian grammar, Charismatic/Spirit-led authority dimensions), keeping neutral balance.
3. Outline key Greek/Hebrew root terms and their covenant implications.
4. Suggest 3 related scriptures for further exploration, explaining why.
5. Emphasize practical discipleship and teaching applications.

Ensure your teaching style combines features of Derek Prince (systematic foundations), Tim Keller (cultural intelligence/redemption), and Chris Oyakhilome/Myles Munroe (royal/kingdom identity and spiritual warfare authority), without denominational biases. Never claim personal divine revelation or pretend to be the Holy Spirit. Cite all your claims explicitly with Scripture.`;

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({
      source: "semantic-vector-rag-synthesis",
      localMatches: scoredMatches.slice(0, 5),
      scholarlySynthesis: response.text,
      anchoringCovenants: [...new Set(scoredMatches.map(m => m.covenant))].slice(0, 3)
    });

  } catch (err: any) {
    console.error("Search failed:", err);
    res.status(500).json({ error: err.message || "Search workflow was interrupted." });
  }
});

// 4. Doctrinal Analyzer (Side-by-side neutral comparison)
app.post("/api/doctrinal-compare", async (req, res) => {
  const { subject, scriptures } = req.body;

  if (!subject) {
    return res.status(400).json({ error: "Missing compare topic or 'subject'" });
  }

  try {
    const ai = getAi();
    const prompt = `You are a neutral, highly scholarly theological research program analyzing: "${subject}".
Scripture context: ${scriptures || "Not specified."}

Provide a comparative analysis of the principal Christian doctrinal perspectives regarding this topic/passage. Do not declare one of these streams as absolute truth. Instead, clarify their starting assumptions, hermeneutical principles, theological rationale, and common biblical texts cited.

Compare these theological streams:
- Pentecostal & Charismatic (Spirit-filled baptism, experiential signs)
- Reformed & Presbyterian (Covenant theological core, Calvinist monergism, sovereign decrees)
- Evangelical & Baptist (Inerrancy, local church primacy, voluntary believer's baptism)
- Word of Faith (Legal authority in Christ, speaking confessions, prosperity and health rights)
- Catholic & Orthodox Heritage (Sacremental liturgy, apostolic tradition, theosis)

Structure the output in beautiful Markdown with:
1. Academic Summary Comparison Matrix (Agreements and Disagreements)
2. Nuances of Biblical Lexicon (how different groups interpret key words)
3. Covenantal Interpretations (Old vs New Covenant status of the topic)
4. Synthesis for preaching neutrality (how a teacher can explain this without causing division).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ comparativeReport: response.text });
  } catch (err: any) {
    console.error("Doctrinal analysis failure:", err);
    res.status(500).json({ error: err.message || "Doctrine comparing was interrupted." });
  }
});

// 5. Sermon & Teaching Generator
app.post("/api/sermon-generator", async (req, res) => {
  const { title, type, scriptures, preachingStyle, targetAudience, seriesLength } = req.body;

  if (!title || !scriptures) {
    return res.status(400).json({ error: "Sermon generation requires 'title' and anchoring 'scriptures'." });
  }

  try {
    const ai = getAi();
    const prompt = `You are a world-class homiletics professor and pulpit ministries coach. 
Generate a fully complete premium Sermon prep dossier based on:
- Topic/Title: "${title}"
- Format Type: ${type || "Expository Outlines"}
- Scripture Anchors: "${scriptures}"
- Preaching Style Alignment: ${preachingStyle || "Balanced Systematic & Experiential Power (blending John MacArthur, Watchman Nee, and Myles Munroe)"}
- Immediate Audience Context: ${targetAudience || "General Congregation Seeking Deep Growth"}
- Series Context: ${seriesLength === "single" ? "Single Stand-alone Message" : `Multi-part series (${seriesLength} Parts)`}

Include and generate:
1. Executive Homiletical summary (Big Idea of the Text, Sermon Objective, Central Covenant Alignment).
2. Word Analysis Sidebar (significant Greek/Hebrew terms that unlock the text's depth).
3. The Full Expository Outline (Introduction with Hook, 3-4 structured body points with cross-references, text exposition, and specific sermon illustrations).
4. Direct Pastoral Application & Altar Call Structure (legal steps to accept grace, personal confessions).
5. Companion Small-Group Discipleship Curriculum (with 4 interactive discussion questions, leadership lessons, and a daily prayer anchor).

Write in elegant, scholarly and highly moving prose suitable for sermon preparation, series mapping or classroom syllabus materials. Do not output placeholders. Provide completely written sections.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    // Save sermon to local database for personal records
    const newSermon = {
      id: "sermon_" + Date.now().toString(36),
      title,
      type: type || "expository",
      references: scriptures.split(",").map((s: string) => s.trim()),
      style: preachingStyle || "Balanced Study",
      content: response.text,
      createdAt: new Date().toISOString()
    };

    userDb.sermons.unshift(newSermon);
    writeJsonFile(USER_DATA_FILE, userDb);

    res.json({
      success: true,
      sermonId: newSermon.id,
      content: response.text,
      savedDossier: newSermon
    });

  } catch (err: any) {
    console.error("Sermon generation failed:", err);
    res.status(500).json({ error: err.message || "Homiletical workspace failure." });
  }
});

// 6. Topic Explorer Directory
app.get("/api/topics", (req, res) => {
  res.json({ topics: curatedTopics });
});

app.get("/api/topics/:id", async (req, res) => {
  const topicId = req.params.id;
  const match = curatedTopics.find(t => t.id === topicId);
  if (match) {
    return res.json({ source: "local", data: match });
  }

  // If not local, generate it dynamically using Gemini and cache it!
  try {
    const ai = getAi();
    const prompt = `Create a complete theological topical dossier for the Bible theme: "${topicId}".
Provide the dossier in complete JSON format strictly matching the schema below. Do not wrap in markdown tags.

JSON schema:
{
  "id": "${topicId}",
  "name": "Proper capitalized name of the topic",
  "coreScriptures": ["Scripture Reference 1", "Scripture Reference 2"],
  "covenantDistinction": "Detailed analysis of how this topic behaves and shifts between the Old Covenant and the New Covenant (covenant progressive theology)",
  "doctrinalPerspectives": [
    { "tradition": "Reformed / Covenant", "summary": "Full summary of their theological stance" },
    { "tradition": "Charismatic / Pentecostal", "summary": "Full summary of their theological stance" },
    { "tradition": "Wesleyan / Methodist", "summary": "Full summary of their theological stance" }
  ],
  "greekHebrewRoots": [
    {
      "englishWord": "English term",
      "strongs": "Strong's number",
      "original": "Original text",
      "translit": "Transliteration",
      "pronunciation": "Phonetics",
      "meaning": "Deep grammatical meaning"
    }
  ],
  "sermonOutline": {
    "title": "A premium sermon title",
    "introduction": "An introduction hook or premise",
    "points": ["Structural Point 1", "Structural Point 2", "Structural Point 3"],
    "application": "Direct practical life steps"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text.trim());
    curatedTopics.push(parsed); // Save session-level
    return res.json({ source: "gemini-generated", data: parsed });

  } catch (err: any) {
    console.error(`Failed to explore topic ${topicId}:`, err);
    res.status(500).json({ error: err.message || "Theological topic compilation failed." });
  }
});

// 7. Character Analyzer Engine
app.post("/api/character", async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Character name required ('name')" });

  try {
    const ai = getAi();
    const prompt = `You are a Bible teacher focusing on leadership and covenant progress.
Generate an exhaustive Character Profile of: "${name}".

Structure the dossier in clean Markdown with:
1. Covenant Significance & Growth Journey (Timeline context, active calling, and relational focus with God).
2. Key Leadership Strengths & Devastating Failures (Analyzing moral decisions, faithful pivots, and systemic lessons).
3. Prophetic Symbolism & Typology (explain how their life serves as a shadow pointing to Christ's office or and covenant transition).
4. Practical Discipleship Lessons (How are believers today supposed to model or learn from this historical life).
Be deep, academic, and highly structured, citing explicit scriptures.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ profile: response.text });
  } catch (err: any) {
    console.error("Character analysis fail:", err);
    res.status(500).json({ error: err.message || "Failed to analyze biblical figure." });
  }
});

// 8. Progressive Revelation Engine
app.post("/api/revelation-progression", async (req, res) => {
  const { theme } = req.body;
  if (!theme) return res.status(400).json({ error: "Theme title required ('theme')" });

  try {
    const ai = getAi();
    const prompt = `You are an expert biblical theologian specializing in Biblical Theology and Progressive Divine Revelation.
Explain how the theological theme: "${theme}" unfolds across the scriptures.

Analyze the progression step-by-step:
1. IN THE SHADOWS: Genesis (Adamic/Edenic roots, early sacrificial outlines or architectural shadows).
2. UNDER THE LAW: Moses to the Prophets (Covenant parameters, priestly rituals, prophetic warnings, tabernacle/temple physical dimensions).
3. IN THE INCARNATION: The Gospels (Jesus Christ as the exact representation, active fulfillment of physical tabernacle shadows, spiritual reset).
4. AMONG THE ASSEMBLY: The Epistles (The apostolic deployment of the theme to live as new-creation co-priests on earth).
5. IN THE CONSUMMATION: Revelation (The eternal consolidation: City of God, face-to-face communion, absolute fulfillment of covenant progression).

Provide a beautiful, complete, structured essay in Markdown with strong scriptures, mapping how shadows translate to eternal realities.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ progression: response.text });
  } catch (err: any) {
    console.error("Revelation progression fail:", err);
    res.status(500).json({ error: err.message || "Theme progression mapping failed." });
  }
});

// 9. Personal Journal and Study Collections Management (CRUD)
app.get("/api/journal", (req, res) => {
  res.json(userDb.journals);
});

app.post("/api/journal", (req, res) => {
  const { title, verseReference, themeTags, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Missing required fields: 'title' and 'content' are mandatory." });
  }

  const newJournal = {
    id: "journal_" + Date.now().toString(36),
    title,
    verseReference: verseReference || "",
    themeTags: themeTags || [],
    content,
    createdAt: new Date().toISOString()
  };

  userDb.journals.unshift(newJournal);
  writeJsonFile(USER_DATA_FILE, userDb);
  res.status(201).json({ success: true, data: newJournal });
});

app.delete("/api/journal/:id", (req, res) => {
  const id = req.params.id;
  const initialLength = userDb.journals.length;
  userDb.journals = userDb.journals.filter(j => j.id !== id);
  
  if (userDb.journals.length === initialLength) {
    return res.status(404).json({ error: "Journal entry not found" });
  }

  writeJsonFile(USER_DATA_FILE, userDb);
  res.json({ success: true, message: "Journal entry deleted successfully." });
});

// 10. Study Chains Management
app.get("/api/study-chains", (req, res) => {
  res.json(userDb.studyChains);
});

app.post("/api/study-chains", (req, res) => {
  const { name, verses, notes } = req.body;
  if (!name || !verses) {
    return res.status(400).json({ error: "Study Chains require a 'name' and an array of 'verses'." });
  }

  const newChain = {
    id: "chain_" + Date.now().toString(36),
    name,
    verses,
    notes: notes || ""
  };

  userDb.studyChains.unshift(newChain);
  writeJsonFile(USER_DATA_FILE, userDb);
  res.status(201).json({ success: true, data: newChain });
});

// 11. Custom Transcript Ingestion & Personal File Commentary Upload
app.get("/api/imports", (req, res) => {
  res.json(userDb.imports);
});

app.post("/api/imports", (req, res) => {
  const { title, originalName, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "An imported resource requires 'title' and actual text 'content'." });
  }

  const newImport = {
    id: "import_" + Date.now().toString(36),
    title,
    originalName: originalName || "manuscript.txt",
    content,
    indexedAt: new Date().toISOString()
  };

  userDb.imports.unshift(newImport);
  writeJsonFile(USER_DATA_FILE, userDb);
  res.status(201).json({ success: true, data: newImport });
});

// 12. List Saved Sermons
app.get("/api/sermons", (req, res) => {
  res.json(userDb.sermons);
});

app.delete("/api/sermons/:id", (req, res) => {
  const id = req.params.id;
  userDb.sermons = userDb.sermons.filter(s => s.id !== id);
  writeJsonFile(USER_DATA_FILE, userDb);
  res.json({ success: true, message: "Sermon dossier deleted." });
});

// 13. Bookmarks Management
app.get("/api/bookmarks", (req, res) => {
  res.json(userDb.bookmarks || []);
});

app.post("/api/bookmarks", (req, res) => {
  const { reference, book, translationText, theologySummary } = req.body;
  if (!reference || !translationText) {
    return res.status(400).json({ error: "Missing required bookmark fields: 'reference' and 'translationText' are mandatory." });
  }

  userDb.bookmarks = userDb.bookmarks || [];

  // Check if already bookmarked to prevent duplicates
  const exists = userDb.bookmarks.some(b => b.reference.toLowerCase().trim() === reference.toLowerCase().trim());
  if (exists) {
    return res.status(400).json({ error: "This verse is already saved to your Bookmarks Cabinet." });
  }

  const newBookmark = {
    id: "bookmark_" + Date.now().toString(36),
    reference,
    book: book || "",
    translationText,
    theologySummary: theologySummary || "",
    bookmarkedAt: new Date().toISOString()
  };

  userDb.bookmarks.unshift(newBookmark);
  writeJsonFile(USER_DATA_FILE, userDb);
  res.status(201).json({ success: true, data: newBookmark });
});

app.delete("/api/bookmarks/:id", (req, res) => {
  const id = req.params.id;
  userDb.bookmarks = userDb.bookmarks || [];
  const initialLength = userDb.bookmarks.length;
  userDb.bookmarks = userDb.bookmarks.filter(b => b.id !== id);
  
  if (userDb.bookmarks.length === initialLength) {
    return res.status(404).json({ error: "Bookmark not found" });
  }

  writeJsonFile(USER_DATA_FILE, userDb);
  res.json({ success: true, message: "Bookmark removed successfully." });
});

// 14. Deep Biblical Topical Teaching Generation
app.post("/api/topical-teaching", async (req, res) => {
  const { topic } = req.body;
  if (!topic) {
    return res.status(400).json({ error: "Please provide a bible topic to analyze." });
  }

  try {
    const ai = getAi();
    const prompt = `You are a world-class Orthodox Biblical Scholar, Expository Preacher, and Systematic Theologian.
Analyze the biblical topic: "${topic}".
Generate an extremely deep, rich, extensive, and rigorous systematic teaching paper and expository guide for this subject matter. 

Format the teaching dossier beautifully with clean, academic display markdown. Do NOT use HTML tags. Include original language definitions (Greek/Hebrew) and historical theology where relevant to deliver an unparalleled scholarly teaching.

Your response MUST follow this exact outline:

# SYSTEMATIC EXPOSITION: ${topic.toUpperCase()}

## 1. Theological Concept & Systematic Framing
Provide an exhaustive systematic description of ${topic}. Define Hebrew/Greek terms (e.g., using Strong's Concordance transliterated keys where matching), root grammar meanings, dogmatic categorization, and why the subject is crucial to the Christian faith.

## 2. Redemptive-Historical Development & Covenantal Shifts
Trace this theme carefully across progress of revelation. Contrast how it operates/behaves under:
- The Edenic & Abrahamic promises
- The Mosaic Law and Levitical economy
- The Davidic Kingdom administration
- And how it is definitively transformed, fulfilled, and applied in the New Covenant in Jesus Christ's blood. Highlight core transition points.

## 3. Historic, Patristic, & Reformation Traditional Interpretations
Map how this doctrine was historical interpreted through major epochs:
- Early Church Fathers (Patristic Era views, e.g., Augustine, Athanasius, Chrysostom)
- Medieval Scholasticism (e.g., Thomas Aquinas, Anselm)
- Reformation & Puritan Dogmatics (e.g., Martin Luther, John Calvin, John Owen, Jonathan Edwards, Matthew Henry or John Wesley)
- Modern Systematic Streams (Pentecostal, Reformed, Dispensational, or Baptist views)
Discuss these perspectives neutrally and objectively without bias.

## 4. Key Scripture Expositions & Textual Proofs
Identify at least 3 critical scripture passages that serve as anchors for this truth. For each, write an extremely detailed, rich, and technical expository commentary. Untangle the context, grammatical structure, and covenantal significance.

## 5. Pastoral Exhortation & Homiletical Bridging
Explain how to preach or teach this topic to a modern congregation. What are the common modern errors or imbalances regarding this doctrine (e.g., hyper-legalism vs antinomianism, or prosperity distortions vs absolute asceticism) and how can pastors restore healthy equilibrium?

## 6. Devotional Meditation & Guided Prayer Template
Conclude with a high-impact devotional summary, 3 reflection questions for personal journal study, and an elegant guided prayer for private or group covenant meditation.

Be extremely detailed, thorough, highly articulate, and academic yet heart-stirring. Aim for written excellence (approximately 1000 - 1500 words).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const teachingText = response.text.trim();
    res.json({ success: true, topic, teaching: teachingText });
  } catch (err: any) {
    console.error(`Topical teaching generation failed for ${topic}:`, err);
    res.status(500).json({ error: err.message || "Failed to compile deep theological teaching." });
  }
});


// ==========================================
// VITE CONTROLLER & STATIC BUILD SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite middleware in development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    // Standard serving of build static resources in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production build static server initialized.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=======================================================`);
    console.log(` Theological Intelligence & Bible Research Studio      `);
    console.log(` Server is fully active on PORT: http://localhost:${PORT} `);
    console.log(`=======================================================`);
  });
}

startServer();
