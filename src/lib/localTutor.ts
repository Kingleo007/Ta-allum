import { DAILY_WORD_PACKS, GRAMMAR_TOPICS, SPEAKING_SCENARIOS } from "@/data/learningModes";
import { UBSE_CHAPTERS } from "@/data/ubseChapters";
import { buildWelcomeMessage, DIALECT_PACKS, pickRandom } from "./dialect";
import {
  DialectMode,
  SessionPointer,
  TutorApiRequest,
  TutorApiResponse,
  WeakWordEntry,
} from "./types";
import { WEAK_WORD_MASTERY_TARGET } from "./weakWords";

/**
 * Accent-tolerant normalization for Indian English + Hinglish STT outputs.
 */
function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Checks whether a spoken transcript looks like wind/noise/too garbled to grade.
 */
function looksLikeNoise(raw: string): boolean {
  const cleaned = normalizeText(raw);
  if (!cleaned || cleaned.length < 2) return true;
  const noiseFillers = new Set(["uh", "um", "hmm", "hm", "ah", "aaa", "mmm"]);
  if (noiseFillers.has(cleaned)) return true;
  return false;
}

/**
 * Accent-friendly keyword matching (accepts minor phonetic/STT spelling drift).
 */
function matchesKeyword(spokenNorm: string, keyword: string): boolean {
  const kw = normalizeText(keyword);
  if (!kw) return false;
  if (spokenNorm.includes(kw)) return true;

  // Common Indian/Pahadi STT variants for UBSE words
  const phoneticAliases: Record<string, string[]> = {
    hailstorm: ["hail storm", "helstorm", "hailstone", "hell storm", "hale storm"],
    apartheid: ["apart height", "apart hide", "aparthied", "aparted", "a part hide"],
    crooks: ["crook", "crucks", "cruks", "trucks"],
    courage: ["karaj", "curage", "corage"],
    triumph: ["try umf", "triump", "trumph"],
    aeroplane: ["airplane", "plane", "aero plane"],
    kitty: ["kitti", "kiti", "city"],
    uttarakhand: ["uttrakhand", "uttarakand", "uttarakhand"],
    wrote: ["rote", "road", "rot"],
  };

  for (const alias of phoneticAliases[kw] ?? []) {
    if (spokenNorm.includes(alias)) return true;
  }

  // Stem match for 5+ char words (e.g. "destroyed" ~ "destroy")
  if (kw.length >= 5) {
    const stem = kw.slice(0, kw.length - 2);
    if (spokenNorm.includes(stem)) return true;
  }

  return false;
}

function detectCommonGrammarSlip(spokenNorm: string): string | null {
  if (/\bhe write\b|\bi write yesterday\b|\byesterday i write\b/.test(spokenNorm)) {
    return "Past ki baat mein 'write' ki jagah 'wrote' bolte hain!";
  }
  if (/\bdidnt went\b|\bdid not went\b/.test(spokenNorm)) {
    return "'Did not' ke baad hamesha 'go' lagta hai, 'went' nahi!";
  }
  if (/\bdidnt knew\b|\bdid not knew\b/.test(spokenNorm)) {
    return "'Did not' ke baad 'knew' nahi, 'know' bolte hain!";
  }
  if (/\bi am live\b/.test(spokenNorm)) {
    return "'I am live' nahi — seedha 'I live' bolna bilkul sahi hota hai!";
  }
  if (/\bmyself\b/.test(spokenNorm)) {
    return "Introduction mein 'Myself' ki jagah 'My name is...' ya 'I am...' bolna zyada sahi hota hai!";
  }
  if (/\bfriends is\b/.test(spokenNorm)) {
    return "'Friends' ek se zyada hain, isliye 'is' ki jagah 'are' lagao!";
  }
  if (/\bwe was\b/.test(spokenNorm)) {
    return "'We' ke saath past mein 'was' nahi, 'were' bolte hain!";
  }
  return null;
}

function startClassStep(
  chapterIndex: number,
  stepIndex: number,
  dialect: DialectMode
): TutorApiResponse {
  const chapter = UBSE_CHAPTERS[chapterIndex] ?? UBSE_CHAPTERS[0];
  const step = chapter.steps[stepIndex];

  if (!step) {
    const pack = DIALECT_PACKS[dialect];
    return {
      spokenReply: `${pickRandom(pack.praise, chapterIndex)} Tumne Chapter ${chapter.number} '${chapter.title}' poora kar liya! Agla chapter padhna hai ya Daily Words ya Tough Words practice karein?`,
      feedbackType: "praise",
      nextPointer: {
        mode: "home",
        itemId: "",
        stepIndex: 0,
        phase: "menu",
      },
      engine: "keyless",
    };
  }

  const kw = step.keyWords[0];
  const spokenReply = `${stepIndex === 0 ? `Chalo Class 10 Chapter ${chapter.number}, '${chapter.title}' shuru karte hain. ` : `Agla part: ${step.title}. `}${step.hindiExplain} Yaad rakhna, '${kw.word}' (${kw.phonetic}) ka matlab hota hai ${kw.hindiMeaning}. ${step.promptQuestionHindi}`;

  return {
    spokenReply,
    englishToRepeat: step.modelAnswer,
    pronunciationTip: `${kw.word} -> "${kw.phonetic}" (${kw.hindiMeaning})`,
    feedbackType: "teach",
    nextPointer: {
      mode: "class_study",
      itemId: chapter.id,
      stepIndex,
      phase: "awaiting_answer",
      lastTargetEnglish: step.modelAnswer,
      lastQuestionHindi: step.promptQuestionHindi,
    },
    engine: "keyless",
  };
}

function startDailyWordStep(
  packIndex: number,
  wordIndex: number,
  dialect: DialectMode
): TutorApiResponse {
  const wordPack = DAILY_WORD_PACKS[packIndex] ?? DAILY_WORD_PACKS[0];
  const vocab = wordPack.words[wordIndex];
  const dPack = DIALECT_PACKS[dialect];

  if (!vocab) {
    return {
      spokenReply: `${pickRandom(dPack.praise, wordIndex)} Tumne '${wordPack.title}' ke saare words practice kar liye! Ab Class Study, Speaking Practice, ya Tough Words try karein?`,
      feedbackType: "praise",
      nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
      engine: "keyless",
    };
  }

  const spokenReply = `Aaj ka word #${wordIndex + 1} hai '${vocab.word}' — bolo '${vocab.phonetic}'. Iska simple matlab hai: ${vocab.hindiMeaning}. Jaise: "${vocab.exampleSentence}" — yaani ${vocab.exampleHindi} Ab tum ye sentence English mein mere peeche bolo: "${vocab.exampleSentence}"`;

  return {
    spokenReply,
    englishToRepeat: vocab.exampleSentence,
    pronunciationTip: `${vocab.word} -> "${vocab.phonetic}" (${vocab.hindiMeaning})`,
    feedbackType: "teach",
    nextPointer: {
      mode: "daily_words",
      itemId: wordPack.id,
      stepIndex: wordIndex,
      phase: "awaiting_answer",
      lastTargetEnglish: vocab.exampleSentence,
    },
    engine: "keyless",
  };
}

function startSpeakingTurn(
  scenarioIndex: number,
  turnIndex: number,
  dialect: DialectMode
): TutorApiResponse {
  const scenario = SPEAKING_SCENARIOS[scenarioIndex] ?? SPEAKING_SCENARIOS[0];
  const turn = scenario.turns[turnIndex];
  const dPack = DIALECT_PACKS[dialect];

  if (!turn) {
    return {
      spokenReply: `${pickRandom(dPack.praise, scenarioIndex)} Tumne '${scenario.title}' speaking practice complete kar li! Bahut badhiya confidence aaya. Aage kya karna chahoge — Class Study, Daily Words, ya Grammar?`,
      feedbackType: "praise",
      nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
      engine: "keyless",
    };
  }

  const intro = turnIndex === 0 ? `${scenario.contextHindi} ` : "";
  return {
    spokenReply: `${intro}${turn.tutorPromptHindi}`,
    englishToRepeat: turn.sampleEnglish,
    pronunciationTip: turn.tipHindi,
    feedbackType: "teach",
    nextPointer: {
      mode: "speaking",
      itemId: scenario.id,
      stepIndex: turnIndex,
      phase: "awaiting_answer",
      lastTargetEnglish: turn.sampleEnglish,
    },
    engine: "keyless",
  };
}

function startGrammarDrill(
  topicIndex: number,
  drillIndex: number,
  dialect: DialectMode
): TutorApiResponse {
  const topic = GRAMMAR_TOPICS[topicIndex] ?? GRAMMAR_TOPICS[0];
  const drill = topic.practiceDrills[drillIndex];
  const dPack = DIALECT_PACKS[dialect];

  if (!drill) {
    return {
      spokenReply: `${pickRandom(dPack.praise, topicIndex)} '${topic.title}' ka rule ab tumhe clear ho gaya! Agla topic padhna hai ya Class Study / Speaking karein?`,
      feedbackType: "praise",
      nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
      engine: "keyless",
    };
  }

  const ruleIntro = drillIndex === 0 ? `${topic.ruleSimpleHindi} Chalo ab ek quick practice karte hain. ` : "Agla sentence try karo: ";
  return {
    spokenReply: `${ruleIntro}${drill.questionHindi}`,
    englishToRepeat: drill.targetEnglish,
    pronunciationTip: topic.title,
    feedbackType: "teach",
    nextPointer: {
      mode: "grammar",
      itemId: topic.id,
      stepIndex: drillIndex,
      phase: "awaiting_answer",
      lastTargetEnglish: drill.targetEnglish,
    },
    engine: "keyless",
  };
}

function startWeakWordsRevision(
  weakWords: WeakWordEntry[],
  index: number,
  dialect: DialectMode
): TutorApiResponse {
  const dPack = DIALECT_PACKS[dialect];
  if (weakWords.length === 0) {
    return {
      spokenReply: `${pickRandom(dPack.praise, 1)} Abhi tumhari Tough Words list bilkul khali hai! Chalo Class Study ya Daily Words shuru karte hain — jin words mein thodi practice chahiye hogi, main yahan save kar lunga.`,
      feedbackType: "praise",
      nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
      engine: "keyless",
    };
  }

  const target = weakWords[index % weakWords.length];
  const remainingNeeded = Math.max(1, WEAK_WORD_MASTERY_TARGET - target.correctStreak);

  return {
    spokenReply: `Chalo ek Tough Word practice karte hain: '${target.word}' (${target.phonetic}), jiska matlab hai ${target.hindiMeaning}. ${remainingNeeded === 1 ? "Ek baar aur sahi bol diya toh ye list se hamesha ke liye hat jayega!" : "Isko English sentence mein bol kar dikhao!"} Bolo: "${target.exampleSentence || `I know the word ${target.word}.`}"`,
    englishToRepeat: target.exampleSentence || `I know the word ${target.word}.`,
    pronunciationTip: `${target.word} -> "${target.phonetic}" (${target.hindiMeaning})`,
    feedbackType: "teach",
    nextPointer: {
      mode: "weak_words",
      itemId: target.word.toLowerCase(),
      stepIndex: index,
      phase: "awaiting_answer",
      lastTargetEnglish: target.exampleSentence || target.word,
    },
    engine: "keyless",
  };
}

/**
 * Checks if the user gave an explicit voice navigation command at any point.
 */
function tryRouteVoiceCommand(
  spokenNorm: string,
  dialect: DialectMode,
  pointer: SessionPointer,
  weakWords: WeakWordEntry[]
): TutorApiResponse | null {
  // Home / menu
  if (
    /\b(menu|home|wapas|band karo|options|kya kar sakte)\b/.test(spokenNorm)
  ) {
    return {
      spokenReply: buildWelcomeMessage(dialect, weakWords.length),
      feedbackType: "welcome",
      nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
      engine: "keyless",
    };
  }

  // Repeat current step
  if (/\b(repeat|dobara|phir se|fir se|samajh nahi|ek baar aur)\b/.test(spokenNorm)) {
    if (pointer.mode === "class_study") {
      const idx = Math.max(0, UBSE_CHAPTERS.findIndex((c) => c.id === pointer.itemId));
      return startClassStep(idx, pointer.stepIndex, dialect);
    }
    if (pointer.mode === "daily_words") {
      const idx = Math.max(0, DAILY_WORD_PACKS.findIndex((p) => p.id === pointer.itemId));
      return startDailyWordStep(idx, pointer.stepIndex, dialect);
    }
    if (pointer.mode === "speaking") {
      const idx = Math.max(0, SPEAKING_SCENARIOS.findIndex((s) => s.id === pointer.itemId));
      return startSpeakingTurn(idx, pointer.stepIndex, dialect);
    }
    if (pointer.mode === "grammar") {
      const idx = Math.max(0, GRAMMAR_TOPICS.findIndex((g) => g.id === pointer.itemId));
      return startGrammarDrill(idx, pointer.stepIndex, dialect);
    }
    if (pointer.mode === "weak_words") {
      return startWeakWordsRevision(weakWords, pointer.stepIndex, dialect);
    }
  }

  // Next / skip
  if (/^(next|skip|aage|agla|aage badho|next question)$/.test(spokenNorm)) {
    if (pointer.mode === "class_study") {
      const idx = Math.max(0, UBSE_CHAPTERS.findIndex((c) => c.id === pointer.itemId));
      return startClassStep(idx, pointer.stepIndex + 1, dialect);
    }
    if (pointer.mode === "daily_words") {
      const idx = Math.max(0, DAILY_WORD_PACKS.findIndex((p) => p.id === pointer.itemId));
      return startDailyWordStep(idx, pointer.stepIndex + 1, dialect);
    }
    if (pointer.mode === "speaking") {
      const idx = Math.max(0, SPEAKING_SCENARIOS.findIndex((s) => s.id === pointer.itemId));
      return startSpeakingTurn(idx, pointer.stepIndex + 1, dialect);
    }
    if (pointer.mode === "grammar") {
      const idx = Math.max(0, GRAMMAR_TOPICS.findIndex((g) => g.id === pointer.itemId));
      return startGrammarDrill(idx, pointer.stepIndex + 1, dialect);
    }
    if (pointer.mode === "weak_words") {
      return startWeakWordsRevision(weakWords, pointer.stepIndex + 1, dialect);
    }
  }

  // Explicit mode/chapter switches (only trigger freely from menu, or when user explicitly asks to switch/open a chapter)
  const explicitSwitch =
    pointer.phase === "menu" ||
    /\b(chapter|shuru|start|open|switch|karao|sikhao|padhao|mode|revise|practice|samjhao)\b/.test(
      spokenNorm
    );

  if (explicitSwitch) {
    // Specific chapters
    if (/\b(chapter 1|chapter one|letter to god|lencho|pehla chapter)\b/.test(spokenNorm)) {
      return startClassStep(0, 0, dialect);
    }
    if (/\b(chapter 2|chapter two|mandela|nelson|doosra chapter)\b/.test(spokenNorm)) {
      return startClassStep(1, 0, dialect);
    }
    if (/\b(chapter 3|chapter three|flying|seagull|aeroplane|teesra chapter)\b/.test(spokenNorm)) {
      return startClassStep(2, 0, dialect);
    }
    if (/\b(chapter 4|chapter four|anne frank|diary|kitty|chautha chapter)\b/.test(spokenNorm)) {
      return startClassStep(3, 0, dialect);
    }
    if (/\b(tough|hard|mushkil|need practice|weak|revise|revision|purane|bhool|mistake)\b/.test(spokenNorm)) {
      return startWeakWordsRevision(weakWords, 0, dialect);
    }
    if (/\b(word|words|vocab|vocabulary|shabd|meaning)\b/.test(spokenNorm)) {
      return startDailyWordStep(0, 0, dialect);
    }
    if (/\b(speak|speaking|bolna|interview|intro|introduction|conversation)\b/.test(spokenNorm)) {
      return startSpeakingTurn(0, 0, dialect);
    }
    if (/\b(grammar|tense|vyakaran|past|present|is am are)\b/.test(spokenNorm)) {
      return startGrammarDrill(0, 0, dialect);
    }
    if (/\b(class|chapter|book|syllabus|ubse|study|padhai|english)\b/.test(spokenNorm)) {
      return startClassStep(0, 0, dialect);
    }
  }

  return null;
}

/**
 * Full Built-In Keyless Voice Tutor — works 100% offline with zero API keys.
 */
export function runLocalTutor(req: TutorApiRequest): TutorApiResponse {
  const { userSpeech, dialect, pointer, weakWords } = req;
  const pack = DIALECT_PACKS[dialect];
  const seed = userSpeech.length + pointer.stepIndex;

  // 1. Check noise / wind / empty speech
  if (looksLikeNoise(userSpeech)) {
    return {
      spokenReply: pickRandom(pack.noiseRetry, seed),
      englishToRepeat: pointer.lastTargetEnglish,
      feedbackType: "noise_retry",
      nextPointer: pointer,
      engine: "keyless",
    };
  }

  const spokenNorm = normalizeText(userSpeech);

  // 2. Check explicit voice commands (switching chapters/modes/repeat/next)
  const routed = tryRouteVoiceCommand(spokenNorm, dialect, pointer, weakWords);
  if (routed) return routed;

  // 3. If currently on Home Menu and user said something general
  if (pointer.mode === "home" || pointer.phase === "menu") {
    return {
      spokenReply: `Samajh gaya! ${pack.menuPrompt} Jaise bolo: "Chapter 1 samjhao" ya "Daily Words sikhao".`,
      feedbackType: "welcome",
      nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
      engine: "keyless",
    };
  }

  // 4. Evaluate spoken answer in CLASS STUDY mode
  if (pointer.mode === "class_study") {
    const chIdx = Math.max(0, UBSE_CHAPTERS.findIndex((c) => c.id === pointer.itemId));
    const chapter = UBSE_CHAPTERS[chIdx] ?? UBSE_CHAPTERS[0];
    const step = chapter.steps[pointer.stepIndex] ?? chapter.steps[0];

    const matchedCount = step.expectedKeywords.filter((kw) =>
      matchesKeyword(spokenNorm, kw)
    ).length;
    const grammarSlip = detectCommonGrammarSlip(spokenNorm);
    const passed = matchedCount >= Math.max(1, Math.ceil(step.expectedKeywords.length * 0.6)) && !grammarSlip;

    if (passed || pointer.phase === "awaiting_retry") {
      const praise = pickRandom(pack.praise, seed);
      const nextStep = chapter.steps[pointer.stepIndex + 1];
      if (!nextStep) {
        return {
          spokenReply: `${praise} "${step.modelAnswer}" — bilkul sahi! Tumne Chapter ${chapter.number} '${chapter.title}' complete kar liya! Agla chapter padhein ya Tough Words practice karein?`,
          feedbackType: "praise",
          nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
          engine: "keyless",
        };
      }
      const nextPayload = startClassStep(chIdx, pointer.stepIndex + 1, dialect);
      return {
        ...nextPayload,
        spokenReply: `${praise} Ab aage badhte hain. ${nextPayload.spokenReply}`,
        feedbackType: "praise",
      };
    }

    // Missed answer -> gently correct, log the step's key word into Weak Words, ask for 1 retry
    const focusWord = step.keyWords[0];
    const slipText = grammarSlip
      ? grammarSlip
      : `Bas thoda sa clear bolte hain: "${step.modelAnswer}".`;

    return {
      spokenReply: `${pickRandom(pack.gentleEncourage, seed)} ${slipText} Maine '${focusWord.word}' (${focusWord.hindiMeaning}) ko tumhari Tough Words list mein save kar liya hai taaki kal phir practice ho sake. Ab mere saath ek baar bolo: "${step.modelAnswer}"`,
      englishToRepeat: step.modelAnswer,
      pronunciationTip: `${focusWord.word} -> "${focusWord.phonetic}"`,
      feedbackType: "gentle_fix",
      nextPointer: {
        ...pointer,
        phase: "awaiting_retry",
        lastTargetEnglish: step.modelAnswer,
      },
      weakWordsToAdd: [
        {
          word: focusWord.word,
          phonetic: focusWord.phonetic,
          hindiMeaning: focusWord.hindiMeaning,
          exampleSentence: focusWord.exampleSentence,
          source: `Ch ${chapter.number}: ${chapter.title}`,
        },
      ],
      engine: "keyless",
    };
  }

  // 5. Evaluate spoken answer in DAILY WORDS mode
  if (pointer.mode === "daily_words") {
    const pIdx = Math.max(0, DAILY_WORD_PACKS.findIndex((p) => p.id === pointer.itemId));
    const wordPack = DAILY_WORD_PACKS[pIdx] ?? DAILY_WORD_PACKS[0];
    const vocab = wordPack.words[pointer.stepIndex] ?? wordPack.words[0];

    const saidWord = matchesKeyword(spokenNorm, vocab.word);
    if (saidWord || pointer.phase === "awaiting_retry") {
      const nextPayload = startDailyWordStep(pIdx, pointer.stepIndex + 1, dialect);
      return {
        ...nextPayload,
        spokenReply: `${pickRandom(pack.praise, seed)} '${vocab.word}' tumne badhiya bola! ${nextPayload.spokenReply}`,
        feedbackType: "praise",
      };
    }

    return {
      spokenReply: `${pickRandom(pack.gentleEncourage, seed)} Is word ko aise bolo: '${vocab.phonetic}' — yaani ${vocab.hindiMeaning}. Maine isse tumhari Tough Words list mein daal diya hai. Ek baar aur bolo: "${vocab.exampleSentence}"`,
      englishToRepeat: vocab.exampleSentence,
      pronunciationTip: `${vocab.word} -> "${vocab.phonetic}"`,
      feedbackType: "gentle_fix",
      nextPointer: {
        ...pointer,
        phase: "awaiting_retry",
        lastTargetEnglish: vocab.exampleSentence,
      },
      weakWordsToAdd: [
        {
          word: vocab.word,
          phonetic: vocab.phonetic,
          hindiMeaning: vocab.hindiMeaning,
          exampleSentence: vocab.exampleSentence,
          source: wordPack.title,
        },
      ],
      engine: "keyless",
    };
  }

  // 6. Evaluate spoken answer in SPEAKING PRACTICE mode
  if (pointer.mode === "speaking") {
    const sIdx = Math.max(0, SPEAKING_SCENARIOS.findIndex((s) => s.id === pointer.itemId));
    const scenario = SPEAKING_SCENARIOS[sIdx] ?? SPEAKING_SCENARIOS[0];
    const turn = scenario.turns[pointer.stepIndex] ?? scenario.turns[0];

    const grammarSlip = detectCommonGrammarSlip(spokenNorm);
    const wordCount = spokenNorm.split(" ").filter(Boolean).length;

    if (grammarSlip && pointer.phase !== "awaiting_retry") {
      return {
        spokenReply: `${pickRandom(pack.gentleEncourage, seed)} ${grammarSlip} Ek baar phir confidence se bolo: "${turn.sampleEnglish}"`,
        englishToRepeat: turn.sampleEnglish,
        pronunciationTip: turn.tipHindi,
        feedbackType: "gentle_fix",
        nextPointer: { ...pointer, phase: "awaiting_retry", lastTargetEnglish: turn.sampleEnglish },
        engine: "keyless",
      };
    }

    if (wordCount >= 3 || pointer.phase === "awaiting_retry") {
      const nextPayload = startSpeakingTurn(sIdx, pointer.stepIndex + 1, dialect);
      return {
        ...nextPayload,
        spokenReply: `${pickRandom(pack.praise, seed)} ${turn.tipHindi} ${nextPayload.spokenReply}`,
        feedbackType: "praise",
      };
    }

    return {
      spokenReply: `${pickRandom(pack.gentleEncourage, seed)} Thoda poora sentence bolne ki koshish karo! Mere peeche bolo: "${turn.sampleEnglish}"`,
      englishToRepeat: turn.sampleEnglish,
      pronunciationTip: turn.tipHindi,
      feedbackType: "gentle_fix",
      nextPointer: { ...pointer, phase: "awaiting_retry", lastTargetEnglish: turn.sampleEnglish },
      engine: "keyless",
    };
  }

  // 7. Evaluate spoken answer in GRAMMAR mode
  if (pointer.mode === "grammar") {
    const gIdx = Math.max(0, GRAMMAR_TOPICS.findIndex((g) => g.id === pointer.itemId));
    const topic = GRAMMAR_TOPICS[gIdx] ?? GRAMMAR_TOPICS[0];
    const drill = topic.practiceDrills[pointer.stepIndex] ?? topic.practiceDrills[0];

    const hitCommonMistake = drill.commonMistakePattern
      ? new RegExp(drill.commonMistakePattern, "i").test(spokenNorm)
      : false;
    const matched = drill.expectedKeywords.filter((kw) => matchesKeyword(spokenNorm, kw)).length;
    const passed = !hitCommonMistake && matched >= Math.max(1, drill.expectedKeywords.length - 1);

    if (passed || pointer.phase === "awaiting_retry") {
      const nextPayload = startGrammarDrill(gIdx, pointer.stepIndex + 1, dialect);
      return {
        ...nextPayload,
        spokenReply: `${pickRandom(pack.praise, seed)} Bilkul sahi grammar! ${nextPayload.spokenReply}`,
        feedbackType: "praise",
      };
    }

    return {
      spokenReply: `${pickRandom(pack.gentleEncourage, seed)} ${drill.correctionHindi} Ek baar phir bolo: "${drill.targetEnglish}"`,
      englishToRepeat: drill.targetEnglish,
      pronunciationTip: topic.title,
      feedbackType: "gentle_fix",
      nextPointer: { ...pointer, phase: "awaiting_retry", lastTargetEnglish: drill.targetEnglish },
      weakWordsToAdd: [
        {
          word: drill.expectedKeywords[1] || drill.expectedKeywords[0],
          phonetic: drill.expectedKeywords[1] || drill.expectedKeywords[0],
          hindiMeaning: topic.title,
          exampleSentence: drill.targetEnglish,
          source: `Grammar: ${topic.title}`,
        },
      ],
      engine: "keyless",
    };
  }

  // 8. Evaluate spoken answer in WEAK WORDS REVISION mode (auto-removes when learned!)
  if (pointer.mode === "weak_words") {
    const currentWord =
      weakWords.find((w) => w.word.toLowerCase() === pointer.itemId.toLowerCase()) ??
      weakWords[0];

    if (!currentWord) {
      return {
        spokenReply: `${pickRandom(pack.praise, seed)} Saare Tough Words complete ho gaye! Ab kya karna chahte ho?`,
        feedbackType: "mastered",
        nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
        engine: "keyless",
      };
    }

    const saidItRight = matchesKeyword(spokenNorm, currentWord.word);

    if (saidItRight) {
      const willMaster = currentWord.correctStreak + 1 >= WEAK_WORD_MASTERY_TARGET;
      const remainingWords = willMaster
        ? weakWords.filter((w) => w.word.toLowerCase() !== currentWord.word.toLowerCase())
        : weakWords;

      if (willMaster) {
        if (remainingWords.length === 0) {
          return {
            spokenReply: `${pack.masteredPraise} '${currentWord.word}' ab pakka yaad ho gaya aur tumhari Tough Words list ab ekdum clean hai! Aage Class Study ya Daily Words karein?`,
            feedbackType: "mastered",
            nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
            weakWordsMastered: [currentWord.word],
            engine: "keyless",
          };
        }
        const nextWord = startWeakWordsRevision(remainingWords, 0, dialect);
        return {
          ...nextWord,
          spokenReply: `${pack.masteredPraise} Chalo agla word dekhte hain. ${nextWord.spokenReply}`,
          feedbackType: "mastered",
          weakWordsMastered: [currentWord.word],
        };
      }

      const nextIdx = (pointer.stepIndex + 1) % weakWords.length;
      const nextWord = startWeakWordsRevision(weakWords, nextIdx, dialect);
      return {
        ...nextWord,
        spokenReply: `${pickRandom(pack.praise, seed)} '${currentWord.word}' ek baar sahi ho gaya — bas ek aur baar sahi bologe toh list se remove ho jayega! ${remainingWords.length > 1 ? `Ab agla word: ${nextWord.spokenReply}` : "Ek baar phir bol kar pakka kar lo!"}`,
        feedbackType: "praise",
        weakWordsProgressed: [currentWord.word],
      };
    }

    return {
      spokenReply: `${pickRandom(pack.gentleEncourage, seed)} Aaram se bolo: '${currentWord.phonetic}' — iska matlab hai ${currentWord.hindiMeaning}. Mere peeche bolo: "${currentWord.exampleSentence || currentWord.word}"`,
      englishToRepeat: currentWord.exampleSentence || currentWord.word,
      pronunciationTip: `${currentWord.word} -> "${currentWord.phonetic}"`,
      feedbackType: "gentle_fix",
      nextPointer: { ...pointer, phase: "awaiting_retry" },
      engine: "keyless",
    };
  }

  return {
    spokenReply: buildWelcomeMessage(dialect, weakWords.length),
    feedbackType: "welcome",
    nextPointer: { mode: "home", itemId: "", stepIndex: 0, phase: "menu" },
    engine: "keyless",
  };
}
