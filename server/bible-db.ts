export interface StrongsTerm {
  word: string;
  transliteration: string;
  pronunciation: string;
  definition: string;
  usageCount: number;
}

export interface ParallelTranslations {
  KJV: string;
  ESV: string;
  NASB: string;
}

export interface WordAnalysis {
  englishWord: string;
  strongs: string;
  original: string;
  translit: string;
  pronunciation: string;
  meaning: string;
}

export interface CrossReference {
  verse: string;
  type: "prophecy-fulfillment" | "thematic" | "typology" | "covenant-parallel";
  description: string;
}

export interface CommentaryExcerpt {
  source: string;
  leaning: string;
  historicalContext: string;
  text: string;
  thematicPoints?: string[];
}

export interface CuratedVerse {
  id: string; // "Gen_1_1"
  reference: string; // "Genesis 1:1"
  book: string;
  chapter: number;
  verse: number;
  translations: ParallelTranslations;
  covenant: string; // "Adamic / Creation Covenant"
  timeline: string; // "Beginning/Creation - c. 4000 BC"
  audience: string; // "Israel in the wilderness (under Moses)"
  literaryContext: string; // "Cosmic origins prologue to the Torah"
  theologicalCore: string; // "Sovereign initiation of cosmic order by God, acting as the foundation for the covenant relationship."
  originalWords: WordAnalysis[];
  crossReferences: CrossReference[];
  commentaries: CommentaryExcerpt[];
  progressiveTheme: string; // "Development of the cosmic Temple"
}

export const curatedVerses: CuratedVerse[] = [
  {
    id: "Gen_1_1",
    reference: "Genesis 1:1",
    book: "Genesis",
    chapter: 1,
    verse: 1,
    translations: {
      KJV: "In the beginning God created the heaven and the earth.",
      ESV: "In the beginning, God created the heavens and the earth.",
      NASB: "In the beginning God created the heavens and the earth."
    },
    covenant: "Edenic / Creation Covenant",
    timeline: "Creation (Prior to historical human record, c. 4000 BC / Epoch)",
    audience: "Israelites during the Red Sea Exodus entering Canaan",
    literaryContext: "Introductory cosmic creation narrative establishing God as absolute Sovereign.",
    theologicalCore: "Ex nihilo creation establishing the primary environment for God's divine presence and the image bearers.",
    originalWords: [
      {
        englishWord: "In the beginning",
        strongs: "H7225",
        original: "בְּרֵאשִׁ֖ית",
        translit: "bere'shiyth",
        pronunciation: "beh-ree-sheeth'",
        meaning: "First, beginning, chief, choice part. Used of time or the prime of life."
      },
      {
        englishWord: "God",
        strongs: "H430",
        original: "אֱלֹהִ֑ים",
        translit: "Elohiym",
        pronunciation: "el-o-heem'",
        meaning: "Plural of majesty. Divine title denoting supreme creator power, ruling judge, and absolute sovereign."
      },
      {
        englishWord: "created",
        strongs: "H1254",
        original: "בָּרָ֖א",
        translit: "bara",
        pronunciation: "baw-raw'",
        meaning: "To shape, fashion, create. In the Qal stem, used exclusively of divine production from nothing."
      }
    ],
    crossReferences: [
      {
        verse: "John 1:1-3",
        type: "covenant-parallel",
        description: "The New Covenant parallel revealing the eternal Word as the agent of Creation."
      },
      {
        verse: "Hebrews 11:3",
        type: "thematic",
        description: "Doctrinal assertion of creation by the Word of God out of invisible substrates."
      },
      {
        verse: "Colossians 1:16-17",
        type: "typology",
        description: "Typology of Christ: All things created by Him, through Him, and for Him, holding together in Him."
      }
    ],
    commentaries: [
      {
        source: "Matthew Henry Commentary",
        leaning: "Nonconformist Protestant (Puritan / Devotional)",
        historicalContext: "Published 1706. Post-Puritan England, focused on pastoral application and devotional warmth.",
        text: "The first verse of the Bible gives us a satisfying and reliable account of the origin of the world. It is the visible frame of heaven and earth, which we see, and the creation of it from nothing. Here is the Great Creator named: ELOHIM. The plural word hints at the Plurality of Persons in the Godhead, but the singular verb indicates the unity of action and essence. We must begin our Bible and our lives keeping God as the center of all things.",
        thematicPoints: ["Absolute Sovereignty", "Trinitarian seed in plural title", "Devotional obedience to origins"]
      },
      {
        source: "John Gill Commentary",
        leaning: "Calvinistic Reformed Baptist (Intellectual / Systematic)",
        historicalContext: "Published 1746–1766. Rigid scholastic era, deeply interested in original language context and covenant dogmatics.",
        text: "Bereshith: In the beginning of time. Eternity is before this. This marks the boundary of the temporal order. Elohim: Not of generic rulers, but the self-existent God who subsists in three co-equal persons (Father, Son, Holy Ghost). Bara: Created ex nihilo. No pre-existing eternal matter. Let us notice also the order: the spiritual realm ('the heavens') was called forth, then the physical theater of redemption ('the earth') was organized for the unfolding of the eternal covenants.",
        thematicPoints: ["Creation ex nihilo", "Distinct covenant of redemption", "Plurality of divine essence"]
      },
      {
        source: "Adam Clarke Commentary",
        leaning: "Methodist / Arminian (Practical / Linguistic / Wesleyan)",
        historicalContext: "Published 1810–1826. Early industrial age, high emphasis on free will, Greek/Hebrew, grammar, and moral duty.",
        text: "The word Elohim represents the self-existent, almighty Being. Creation is the work of infinite wisdom. This word is grammatically plural, representing the three distinct offices or manifestations of divinity, yet functioning in singular unity. The heavens represent the atmospheric and starry regions; the earth represents the terrene sphere, prepared in stages to make moral choice and human sanctification viable under the sovereign goodness of the Father.",
        thematicPoints: ["Grammatical precision", "Human agency setting", "Dynamic divine providence"]
      }
    ],
    progressiveTheme: "The Divine Sanctuary of Creation: The universe is built as a three-tier temple, with the holy place on earth where priest-helpers are to rule."
  },
  {
    id: "John_1_1",
    reference: "John 1:1",
    book: "John",
    chapter: 1,
    verse: 1,
    translations: {
      KJV: "In the beginning was the Word, and the Word was with God, and the Word was God.",
      ESV: "In the beginning was the Word, and the Word was with God, and the Word was God.",
      NASB: "In the beginning was the Word, and the Word was with God, and the Word was God."
    },
    covenant: "New Covenant Fulfillment",
    timeline: "Eternity Past / Incarnate Prologue (c. 4 BC - 30 AD)",
    audience: "Cosmopolitan Greco-Roman Christians and Jewish Diaspora in Ephesus",
    literaryContext: "Profound theological prologue establishing the pre-existence and deity of Jesus Christ.",
    theologicalCore: "The Logos as eternal self-expression of the Father, co-equal and co-eternal, initiating the New Creation.",
    originalWords: [
      {
        englishWord: "In the beginning",
        strongs: "G746",
        original: "Ἐν ἀρχῇ",
        translit: "en archē",
        pronunciation: "en ar-khay'",
        meaning: "Active start, first state, origin, pre-eminence, ruler, supremacy."
      },
      {
        englishWord: "the Word",
        strongs: "G3056",
        original: "ὁ λόγος",
        translit: "ho logos",
        pronunciation: "ho log'-os",
        meaning: "The spoken word, speech, reason, the divine expression. In Johannine theology, the incarnate Son of God."
      },
      {
        englishWord: "with God",
        strongs: "G4314",
        original: "πρὸς τὸν θεόν",
        translit: "pros ton theon",
        pronunciation: "pros ton theh-on'",
        meaning: "Face to face with, active relational communion, distinct personal interaction."
      }
    ],
    crossReferences: [
      {
        verse: "Genesis 1:1",
        type: "covenant-parallel",
        description: "Symmetric connection of beginnings. One initiates the physical universe, the other reveals the spiritual Person who did it."
      },
      {
        verse: "1 John 1:1-2",
        type: "thematic",
        description: "Epistolary confirmation of hearing, seeing, and handling the Word of Life who was with the Father."
      },
      {
        verse: "Revelation 19:13",
        type: "prophecy-fulfillment",
        description: "The apocalyptic consummation of history: The conquering King is officially called 'The Word of God'."
      }
    ],
    commentaries: [
      {
        source: "John Gill Commentary",
        leaning: "Calvinistic Reformed Baptist",
        historicalContext: "Reformed scholastic defense of Christ's supreme deity against rising deism and unitarianism in the 18th century.",
        text: "The Word was not only a spoken decree, but an active, pre-existent hypostasis or divine Person. 'In the beginning' denotes eternity, for if the Word was already in the beginning, He did not begin; He existed before time. 'With God' denotes distinct personality—He was not the Father, but of the same nature. 'And the Word was God' is a supreme declaration of co-equality. There is no subordination of essence, only of covenant role.",
        thematicPoints: ["Pre-existence of Christ", "Anti-Arian Christology", "Distinct hypostatic union"]
      },
      {
        source: "Matthew Henry Commentary",
        leaning: "Nonconformist Protestant",
        historicalContext: "English pastoral defense of vital Christian spirituality based on the deity of the Savior.",
        text: "Jesus is called the Logos, because as our words declare our minds, so Christ declares the mind of the Father. He was in the beginning, as active Creator, and in close fellowship of love, being with God 'face to face' in perfect delight. He is the ultimate physician of our souls. All our teachings must find their center in this divine savior who came down to make the New Covenant."
      }
    ],
    progressiveTheme: "The Incarnation of the Temple: The Logos who tabernacles among humans, replacing the structural shadows of the tabernacle with his glorious body."
  },
  {
    id: "Rom_8_1",
    reference: "Romans 8:1",
    book: "Romans",
    chapter: 8,
    verse: 1,
    translations: {
      KJV: "There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit.",
      ESV: "There is therefore now no condemnation for those who are in Christ Jesus.",
      NASB: "Therefore there is now no condemnation for those who are in Christ Jesus."
    },
    covenant: "New Covenant Liberation",
    timeline: "Apostolic Age (c. 57 AD)",
    audience: "House churches of Jew and Gentile believers in Rome under imperial pressure",
    literaryContext: "Climax of the justification and sanctification argument, transitioning from moral struggle to Spirit-filled walk.",
    theologicalCore: "Legal acquittal and spiritual regeneration of the believer unified with Christ, removing guilt and law's penalty.",
    originalWords: [
      {
        englishWord: "no condemnation",
        strongs: "G2631",
        original: "οὐδὲν κατάκριμα",
        translit: "ouden katakrima",
        pronunciation: "oo-den' kat-ak'-ree-mah",
        meaning: "Absolute zero-sentence. The legal penalty or judicial sentence representing crime or guilt."
      },
      {
        englishWord: "in Christ",
        strongs: "G1722",
        original: "ἐν Χριστῷ",
        translit: "en Christō",
        pronunciation: "en khris-to'",
        meaning: "Mystical, legal union. Incorporated within the body, life, and status of the anointed Savior."
      }
    ],
    crossReferences: [
      {
        verse: "Galatians 3:13",
        type: "covenant-parallel",
        description: "Christ redeemed us from the curse of the Law, bearing the condemnation in our place."
      },
      {
        verse: "John 5:24",
        type: "thematic",
        description: "Passage from judgment to life by hearing and believing in the Son."
      }
    ],
    commentaries: [
      {
        source: "Albert Barnes Notes",
        leaning: "New School Presbyterian (Reformed Evang. / Practical)",
        historicalContext: "Published 1830s-1850s. High relevance to the American Second Great Awakening, moral struggle, and dynamic social action.",
        text: "The word 'therefore' refers to the grand theological climax of the previous chapters. The condemnation refers to the penalty of the divine law. In Christ Jesus, we are unified with Him. The clause found in KJV ('who walk not...') is a gloss likely brought from verse 4, representing the result of salvation, not the causative legal condition. acquittance is entirely based on being 'in Christ'.",
        thematicPoints: ["Justification by modern covenant faith", "Union with Christ as standard security", "Removing legal anxiety"]
      }
    ],
    progressiveTheme: "From Curse to Legal Adoption: The New Covenant secures perpetual righteousness and removes the fear of the penal system of the law."
  },
  {
    id: "Eph_2_8",
    reference: "Ephesians 2:8",
    book: "Ephesians",
    chapter: 2,
    verse: 8,
    translations: {
      KJV: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:",
      ESV: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God,",
      NASB: "For by grace you have been saved through faith; and this is not of yourselves, it is the gift of God;"
    },
    covenant: "New Covenant Grace",
    timeline: "Apostolic Age (c. 62 AD)",
    audience: "Gentile house churches in Ephesus and Asia Minor experiencing integration into Israel's commonwealth.",
    literaryContext: "Paul's structural explanation of the transition from being children of wrath to being raised up and seated in heavenly places with Christ.",
    theologicalCore: "Salvation is initiated entirely by unmerited divine grace and received instrumentally through faith, preventing any form of human boasting.",
    originalWords: [
      {
        englishWord: "by grace",
        strongs: "G5485",
        original: "χάριτί",
        translit: "chariti",
        pronunciation: "khar'-ee-tee",
        meaning: "Unmerited divine favor, active spiritual influence of God affecting human hearts."
      },
      {
        englishWord: "saved",
        strongs: "G4982",
        original: "σεσωσμένοι",
        translit: "sesōsmenoi",
        pronunciation: "ses-oze-men'-oy",
        meaning: "Delivered, rescued, preserved from ultimate death, brought into active safety."
      },
      {
        englishWord: "through faith",
        strongs: "G4102",
        original: "διὰ πίστεως",
        translit: "dia pisteos",
        pronunciation: "dee-ah' pis'-te-os",
        meaning: "By means of trust, conviction of truth, absolute reliance upon the character and finished work of another."
      }
    ],
    crossReferences: [
      {
        verse: "Romans 3:24",
        type: "covenant-parallel",
        description: "Justification is given freely by his grace through the redemption that is in Christ Jesus."
      },
      {
        verse: "Titus 2:11",
        type: "thematic",
        description: "The grace of God has appeared, bringing salvation for all people."
      }
    ],
    commentaries: [
      {
        source: "John Gill Commentary",
        leaning: "Calvinistic Reformed Baptist",
        historicalContext: "18th century strict covenant theology defending sovereign grace and monergism.",
        text: "The cause of salvation is grace, which is the free favor of God, flowing completely from His sovereign will. Salvation through faith does not mean faith is the causative element, but the receiving instrument. Some argue whether 'this is not of yourselves' refers to grace, salvation, or faith. Grammatically, 'this' (touto, neuter) refers to the entire sentence context: the work of salvation received through faith. It is in its entirety a sovereign gift of the Father.",
        thematicPoints: ["Sovereign Monergism", "Faith as passive instrument", "Absolute unmerited gift"]
      },
      {
        source: "Adam Clarke Commentary",
        leaning: "Methodist / Arminian Scholar",
        historicalContext: "19th century grammatical Wesleyan focus promoting active human moral agency under prevenient grace.",
        text: "By grace (unmerited favor) you are saved (rescued from sin and wrath). This is received through faith, which is the act of the human mind cooperating with prevenient grace. Salvation is the gift; faith is the required human response made possible by the Spirit. Both the invitation and the capacity to believe are gifts from God, but the actual act of believing is the duty of the sinner, preserving moral responsibility.",
        thematicPoints: ["Synergistic response", "Capacity vs act of faith", "Prevenient grace enablement"]
      }
    ],
    progressiveTheme: "The Manifestation of Grace: The progressive unfolding of God's redemptive favor from shadows in the Abrahamic promise to absolute, law-free deployment in Christ."
  },
  {
    id: "Gal_2_20",
    reference: "Galatians 2:20",
    book: "Galatians",
    chapter: 2,
    verse: 20,
    translations: {
      KJV: "I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me: and the life which I now live in the flesh I live by the faith of the Son of God, who loved me, and gave himself for me.",
      ESV: "I have been crucified with Christ. It is no longer I who live, but Christ who lives in me. And the life I now live in the flesh I live by faith in the Son of God, who loved me and gave himself for me.",
      NASB: "I have been crucified with Christ; and it is no longer I who live, but Christ lives in me; and the life which I now live in the flesh I live by faith in the Son of God, who loved me and gave Himself up for me."
    },
    covenant: "New Covenant Union / Identification",
    timeline: "Apostolic Age (c. 48 AD)",
    audience: "Churches of Galatia reverting to Mosaic legalism and ceremonial boundary markers.",
    literaryContext: "Paul's climactic defense of justification by faith apart from works of the law, refuting Peter's temporary separation in Antioch.",
    theologicalCore: "The literal co-crucifixion and co-resurrection of the believer with Christ. Our old identity under the law's curse is executed; Christ becomes the vital source of our living.",
    originalWords: [
      {
        englishWord: "crucified with",
        strongs: "G4957",
        original: "συνεσταύρωμαι",
        translit: "synestauromai",
        pronunciation: "soon-es-tow'-rom-ay",
        meaning: "To crucify together with. Passive perfect tense denoting a completed historical act with continuing eternal realities."
      },
      {
        englishWord: "lives in me",
        strongs: "G2198",
        original: "ζῇ ἐν ἐμοί",
        translit: "zē en emoi",
        pronunciation: "dzay en em-oy'",
        meaning: "Active indwelling life, providing vitalizing spiritual and moral power from within."
      }
    ],
    crossReferences: [
      {
        verse: "Romans 6:6",
        type: "typology",
        description: "Knowing this, that our old self was crucified with Him, in order that our body of sin might be done away with."
      },
      {
        verse: "Colossians 3:3",
        type: "thematic",
        description: "For you have died, and your life is hidden with Christ in God."
      }
    ],
    commentaries: [
      {
        source: "Matthew Henry Commentary",
        leaning: "Puritan / Devotional Protestant",
        historicalContext: "18th century English devotional focus on personal covenant relationship in Christ.",
        text: "To be crucified with Christ is to be dead to the law's covenant demands and to the world's sinful dominion. The Christian lives, yet his spiritual life is not of his own raw keeping. It is Christ who lives in him by His Spirit, animating him, directing him, and strengthening him. Faith is the great grace that connects us to Christ, relying on Him who loved us, and gave Himself up as a ransom.",
        thematicPoints: ["Spiritual identification", "Dead to the law's threats", "Daily Christ-animated living"]
      },
      {
        source: "John Gill Commentary",
        leaning: "Calvinistic Reformed Baptist",
        historicalContext: "Systematic 18th century defense of representative covenants, federal headship, and legal substitution.",
        text: "Crucified with Christ: Representatively, when Christ was crucified, all His elect were crucified in Him as their Federal Head, satisfying the law's legal penal requirements. Personally, when the Spirit applies this death, slaying the power of the old covenant of works. It is no longer I who live—the Old Adam, checking legal tabs—but Christ who lives in me as the sole principle of righteousness and active sanctification.",
        thematicPoints: ["Federal Headship representation", "Death to the legal covenant", "Christ as active sovereign guide"]
      }
    ],
    progressiveTheme: "The Covenant Sanctuary of the Heart: The physical temple where God dwelt in shadows is replaced by the human body indwelt by the risen Logos."
  },
  {
    id: "Rom_5_1",
    reference: "Romans 5:1",
    book: "Romans",
    chapter: 5,
    verse: 1,
    translations: {
      KJV: "Therefore being justified by faith, we have peace with God through our Lord Jesus Christ:",
      ESV: "Therefore, since we have been justified by faith, we have peace with God through our Lord Jesus Christ.",
      NASB: "Therefore, having been justified by faith, we have peace with God through our Lord Jesus Christ,"
    },
    covenant: "New Covenant Reconciliation",
    timeline: "Apostolic Age (c. 57 AD)",
    audience: "Jew and Gentile house churches in Rome experiencing ethnic divisions and civil hostility under Nero.",
    literaryContext: "Transition from the legal mechanics of justification (chapters 1-4) to the practical, relational fruits of salvation (chapters 5-8).",
    theologicalCore: "Acquittal leads immediately to a permanent state of reconciliation, ending the hostility between the holy Creator and sinful humanity.",
    originalWords: [
      {
        englishWord: "justified",
        strongs: "G1344",
        original: "δικαιωθέντες",
        translit: "dikaiothentes",
        pronunciation: "dik-ah-yo-then'-tes",
        meaning: "Declared legally righteous, acquitted, judicial decision of absolute clearance."
      },
      {
        englishWord: "peace",
        strongs: "G1515",
        original: "εἰρήνην",
        translit: "eirēnēn",
        pronunciation: "i-ray'-nane",
        meaning: "Reconciliation, rest, tranquility of secure association, absolute cessation of war state."
      }
    ],
    crossReferences: [
      {
        verse: "Romans 8:31",
        type: "covenant-parallel",
        description: "If God is for us, who can be against us? A rhetorical defense of the peace established in chapter 5."
      },
      {
        verse: "Ephesians 2:14",
        type: "thematic",
        description: "For He Himself is our peace, who made both Jew and Gentile groups into one entity."
      }
    ],
    commentaries: [
      {
        source: "John Gill Commentary",
        leaning: "Calvinistic Reformed Baptist",
        historicalContext: "Sovereign grace focus in the midst of Arminian vs Calvinist controversies.",
        text: "Justified by faith, that is, by the righteousness of Christ imputed to us and received by faith. The result of this legal act is 'peace with God'—not peace of our own manufacture, but a covenant state of absolute reconciliation. The enmity is slain; the law is satisfied; justice is fully satisfied; God is legally reconciled to us and we to Him, through the blood-mediation of Jesus.",
        thematicPoints: ["Imputed righteousness foundation", "Legally binding reconciliation", "Cessation of the divine wrath state"]
      },
      {
        source: "Adam Clarke Commentary",
        leaning: "Methodist / Arminian Scholar",
        historicalContext: "Wesleyan focus on experiential assurance and active personal sanctification.",
        text: "Therefore, since we are acquitted of our past sins by believing on Christ, we have 'peace with God'—peace of conscience, knowing we are no longer under condemnation, and active confidence that God is our loving Father. This peace is a dynamic, experienced reality of the Spirit, which must be guarded through faithful obedience and active alignment with holiness.",
        thematicPoints: ["Peace of conscience assurance", "Experimental confidence in grace", "Conditional holiness preservation"]
      }
    ],
    progressiveTheme: "From War to Shalon Covenant: The progressive end of global enmity, transitioning from the broken Adamic relationship to the permanent peace of the New Creation."
  },
  {
    id: "Phil_3_9",
    reference: "Philippians 3:9",
    book: "Philippians",
    chapter: 3,
    verse: 9,
    translations: {
      KJV: "And be found in him, not having mine own righteousness, which is of the law, but that which is through the faith of Christ, the righteousness which is of God by faith:",
      ESV: "and be found in him, not having a righteousness of my own that comes from the law, but that which comes through faith in Christ, the righteousness from God that depends on faith—",
      NASB: "and may be found in Him, not having a righteousness of my own derived from the Law, but that which is through faith in Christ, the righteousness which comes from God on the basis of faith,"
    },
    covenant: "New Covenant Imputation",
    timeline: "Apostolic Age (c. 62 AD)",
    audience: "Congregation in Philippi dealing with early legalist Judaizing teachers requiring physical circumcision.",
    literaryContext: "Paul counts all his highly-prized Jewish legal achievements and pedigree as 'refuse' (skubala) compared to knowing Christ.",
    theologicalCore: "Imputed righteousness of divine origin entirely replaces self-manufactured legal compliance as the sole basis of standing before God.",
    originalWords: [
      {
        englishWord: "mine own righteousness",
        strongs: "G1343",
        original: "ἐμὴν δικαιοσύνην",
        translit: "emēn dikaiosynēn",
        pronunciation: "em-ane' dik-ah-yos-oo'-nane",
        meaning: "Personal righteousness originating from self-will or strict adherence to legal codes."
      },
      {
        englishWord: "through faith",
        strongs: "G4102",
        original: "διὰ πίστεως",
        translit: "dia pisteōs",
        pronunciation: "dee-ah' pis'-te-os",
        meaning: "By means of trust or faith, acting as the receiving channel of external justification."
      }
    ],
    crossReferences: [
      {
        verse: "2 Corinthians 5:21",
        type: "covenant-parallel",
        description: "He made Him who knew no sin to be sin on our behalf, so that we might become the righteousness of God in Him."
      },
      {
        verse: "Isaiah 64:6",
        type: "typology",
        description: "Prophetic parallel stating all human self-righteous deeds are as filthy garments before a holy God."
      }
    ],
    commentaries: [
      {
        source: "John Gill Commentary",
        leaning: "Calvinistic Reformed Baptist",
        historicalContext: "Defending imputed righteousness against moralist legalism in English Protestantism.",
        text: "Not having mine own righteousness which is of the law—this is a righteousness Paul worked hard for but realized was completely worthless. The true righteousness is that of Jesus Christ, imputed by God the Father. Faith does not create this righteousness; it is simply the hand that receives it. It is titled the 'righteousness of God' because it was planned by the Father, worked out by the Son, and is applied by the Spirit.",
        thematicPoints: ["Imputed righteousness core", "Shedding self-works criteria", "The Hand of Faith metaphor"]
      }
    ],
    progressiveTheme: "The Garments of the High Priest: The animal skin cover in Genesis and the physical priest robes under Moses find their perfect realization in the imputed righteousness of Christ."
  }
];


export interface CuratedTopic {
  id: string;
  name: string;
  coreScriptures: string[];
  covenantDistinction: string;
  doctrinalPerspectives: {
    tradition: string;
    summary: string;
  }[];
  greekHebrewRoots: WordAnalysis[];
  sermonOutline: {
    title: string;
    introduction: string;
    points: string[];
    application: string;
  };
}

export const curatedTopics: CuratedTopic[] = [
  {
    id: "grace",
    name: "Grace (Charis / Chen)",
    coreScriptures: ["Ephesians 2:8-9", "Romans 3:24", "Titus 2:11"],
    covenantDistinction: "In the Old Covenant, grace (Chen) appeared as sovereign favor or pity showing safety. Under the New Covenant, grace (Charis) is revealed not just as dynamic attitude but as an active supernatural force, personified in Christ, providing unearned righteousness and empowerment for sanctified living.",
    doctrinalPerspectives: [
      {
        tradition: "Reformed",
        summary: "Monergistic grace (Irresistible and Unconditional), strictly active in the elect to guarantee regeneration and final perseverance."
      },
      {
        tradition: "Arminian / Wesleyan",
        summary: "Synergistic grace. Prevenient (enabling) grace restores free will to all humans, allowing them to cooperate with or reject saving faith."
      },
      {
        tradition: "Word of Faith / Charismatic",
        summary: "Empowering identity grace. Active spiritual influence that transfers the legal rights of Christ into the believer, empowering divine health, victory over spiritual enemies, and abundance."
      }
    ],
    greekHebrewRoots: [
      {
        englishWord: "Grace",
        strongs: "G5485",
        original: "χάρις",
        translit: "charis",
        pronunciation: "khar'-ece",
        meaning: "Unmerited divine favor, spiritual influence acting on the heart, gratitude, joy, gift."
      },
      {
        englishWord: "Favor/Pity",
        strongs: "H2580",
        original: "חֵן",
        translit: "chen",
        pronunciation: "klane",
        meaning: "Precious favor, grace, elegance, acceptance, sovereign approval."
      }
    ],
    sermonOutline: {
      title: "The Throne of Grace: Sovereign Favor, Supreme Power",
      introduction: "Contextualizing humanity's spiritual debt and opening the gateway to the throne of God through Jesus' blood.",
      points: [
        "The Acquittal of Grace (Romans 3:24): True righteousness credited to our legal account without human manufacturing.",
        "The Sanctifying Force of Grace (Titus 2:11-12): Grace is not license; it is the resident teacher of holy living and discipline.",
        "The Sufficiency in Weakness (2 Corinthians 12:9): Divine structural capacity taking over where human limits crash."
      ],
      application: "Repent of works-righteousness, cease striving, and align your confession with the finished work of Christ."
    }
  },
  {
    id: "kingdom",
    name: "The Kingdom of God (Basileia / Malkuth)",
    coreScriptures: ["Matthew 6:33", "Mark 1:15", "Luke 17:21", "Romans 14:17"],
    covenantDistinction: "Transition from the physical theocratic kingdom of Israel under David's line to the spiritual, borderless kingdom initiated in Christ's ministry, culminating in an eternal new-creation territory.",
    doctrinalPerspectives: [
      {
        tradition: "Covenant Theology",
        summary: "The Kingdom is the church as the mystical community of believers under Christ's internal lordship, awaiting physical consummation."
      },
      {
        tradition: "Dispensationalism",
        summary: "Distinguishes the Church from the literal, future, millennial restoration of the Davidic throne in Israel."
      },
      {
        tradition: "Charismatic / Myles Munroe line",
        summary: "A practical governing system. Reclaiming royal authority on earth. Citizens demonstrating the culture, power, and prosperity of heaven today of the king."
      }
    ],
    greekHebrewRoots: [
      {
        englishWord: "Kingdom",
        strongs: "G932",
        original: "βασιλεία",
        translit: "basileia",
        pronunciation: "bas-il-i'-ah",
        meaning: "Royal domain, sovereign reign, kingship, domain of dominion."
      }
    ],
    sermonOutline: {
      title: "Seeking the Kingdom First",
      introduction: "Reframing our daily struggles to align with the sovereign administration of Jesus Christ.",
      points: [
        "The Reality of the Unseen Realm: Entering by the new birth.",
        "The Laws of Kingdom Living: Righteousness, peace, and joy in the Holy Ghost.",
        "The Assignment of Dominion: Deploying spiritual authorization to change physical atmospheres."
      ],
      application: "Audit your priorities and transfer your allegiance from worldly systems to the ruling majesty of Christ."
    }
  }
];
