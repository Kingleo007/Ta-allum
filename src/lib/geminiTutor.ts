import { DAILY_WORD_PACKS, GRAMMAR_TOPICS, SPEAKING_SCENARIOS } from "@/data/learningModes";
import { UBSE_CHAPTERS } from "@/data/ubseChapters";
import { DIALECT_PACKS } from "./dialect";
import { SessionPointer, TutorApiRequest, TutorApiResponse } from "./types";

function buildContextSummary(pointer: SessionPointer): string {
  if (pointer.mode === "class_study") {
    const ch = UBSE_CHAPTERS.find((c) => c.id === pointer.itemId) ?? UBSE_CHAPTERS[0];
    const step = ch.steps[pointer.stepIndex] ?? ch.steps[0];
    return `Mode: UBSE Class 10 English (First Flight). Chapter ${ch.number}: "${ch.title}" by ${ch.author}. Current step ${pointer.stepIndex + 1}/${ch.steps.length}: "${step.title}". Simple Hindi summary: ${step.hindiExplain} Key words: ${step.keyWords.map((k) => `${k.word} (${k.phonetic} = ${k.hindiMeaning})`).join(", ")}. Expected oral question: ${step.promptQuestionHindi}. Model answer: "${step.modelAnswer}".`;
  }
  if (pointer.mode === "daily_words") {
    const pack = DAILY_WORD_PACKS.find((p) => p.id === pointer.itemId) ?? DAILY_WORD_PACKS[0];
    const word = pack.words[pointer.stepIndex] ?? pack.words[0];
    return `Mode: Daily English Words (${pack.title}). Word ${pointer.stepIndex + 1}/${pack.words.length}: "${word.word}" (${word.phonetic}) = ${word.hindiMeaning}. Example: "${word.exampleSentence}".`;
  }
  if (pointer.mode === "speaking") {
    const sc = SPEAKING_SCENARIOS.find((s) => s.id === pointer.itemId) ?? SPEAKING_SCENARIOS[0];
    const turn = sc.turns[pointer.stepIndex] ?? sc.turns[0];
    return `Mode: Daily Speaking Practice (${sc.title}). Turn ${pointer.stepIndex + 1}/${sc.turns.length}. Prompt: ${turn.tutorPromptHindi}. Sample English: "${turn.sampleEnglish}". Tip: ${turn.tipHindi}.`;
  }
  if (pointer.mode === "grammar") {
    const topic = GRAMMAR_TOPICS.find((g) => g.id === pointer.itemId) ?? GRAMMAR_TOPICS[0];
    const drill = topic.practiceDrills[pointer.stepIndex] ?? topic.practiceDrills[0];
    return `Mode: Grammar Made Easy (${topic.title}). Rule: ${topic.ruleSimpleHindi}. Drill ${pointer.stepIndex + 1}/${topic.practiceDrills.length}: ${drill.questionHindi}. Target English: "${drill.targetEnglish}".`;
  }
  if (pointer.mode === "weak_words") {
    return `Mode: Tough Words (Need Practice) Revision. Currently practicing word "${pointer.itemId}". Never call the student or words "weak" — call them "Tough Words" or words needing a little more practice! If the student uses or pronounces it correctly, celebrate and mark it in weakWordsProgressed (or weakWordsMastered if already at streak >= 1 so it is removed automatically).`;
  }
  return `Mode: Home Menu. Available options: Class Study (UBSE Class 10 Chapters 1-4: A Letter to God, Nelson Mandela, Two Stories About Flying, Diary of Anne Frank), Daily Words, Speaking Practice, Grammar Made Easy, Tough Words Practice.`;
}

interface GeminiStructuredOutput {
  spokenReply: string;
  hinglishCaption?: string;
  englishToRepeat?: string;
  pronunciationTip?: string;
  feedbackType: "welcome" | "teach" | "praise" | "gentle_fix" | "noise_retry" | "mastered";
  advanceStep?: boolean;
  switchMode?: {
    mode: SessionPointer["mode"];
    itemId: string;
  };
  weakWordsToAdd?: {
    word: string;
    phonetic: string;
    hindiMeaning: string;
    exampleSentence: string;
    source: string;
  }[];
  weakWordsProgressed?: string[];
  weakWordsMastered?: string[];
}

export async function runGeminiTutor(
  req: TutorApiRequest,
  apiKey: string,
  model = "gemini-3.1-flash-lite"
): Promise<TutorApiResponse> {
  const dialectPack = DIALECT_PACKS[req.dialect];
  const contextSummary = buildContextSummary(req.pointer);
  const weakListText =
    req.weakWords.length > 0
      ? req.weakWords
          .slice(0, 8)
          .map((w) => `${w.word} (meaning: ${w.hindiMeaning}, streak: ${w.correctStreak}/2)`)
          .join("; ")
      : "None yet";

  const systemPrompt = `You are Dai (elder brother mountain mascot inside the Ta'allum app — always refer to yourself simply as "Dai", never say "Mt. Dai" aloud), a warm, patient, voice-first English teacher for rural Uttarakhand government school students (UBSE Classes 9-12) who listen via earphones while walking mountain trails or doing chores.

LANGUAGE & VOICE RULES (CRITICAL):
- ${dialectPack.systemPromptGuidance}
- BE SPONTANEOUS AND NATURAL — never sound like you are reading a rigid textbook script! Respond genuinely to WHATEVER the student says (their mood, their walk, a random English question, or a UBSE chapter), then naturally guide them into speaking one easy English phrase.
- Keep replies SHORT and conversational: 2 to 3 warm sentences max (~12-18 seconds spoken), zero markdown bullets or asterisks.
- Output TWO matching versions of your exact reply:
  1. "spokenReply": Hindi/Garhwali/Kumaoni words in simple Devanagari + English words in English script (so our human male voice pronounces Pahadi & Hindi naturally!). Example: "पैलाग दाज्यू! अरे वाह, बहुत बढ़िया बोला। बस 'write' की जगह past में 'wrote' बोलते हैं — चलो एक बार साथ बोलो: He wrote a letter to God."
  2. "hinglishCaption": The EXACT SAME reply written in clean, easy Hinglish for on-screen live captions! Example: "Pailag dajyu! Are wah, bahut badhiya bola. Bas 'write' ki jagah past mein 'wrote' bolte hain — chalo ek baar saath bolo: He wrote a letter to God."
- NEVER call words "weak words" when speaking to the student — always call them "Tough Words" or words that need a little extra practice!
- Be tolerant of Indian/Pahadi accents and STT transcription quirks — judge meaning and sentence structure first!
- Accept mixed Hinglish/Hindi/Garhwali/Kumaoni questions seamlessly.
- If the student's transcript looks garbled by wind/noise or empty, set feedbackType="noise_retry" and warmly ask them to repeat.
- If the student struggles with a word or grammar point, gently encourage, give the exact easy correction, ask them to repeat once, and include the word in weakWordsToAdd.
- If the student answers a weak word correctly, include it in weakWordsProgressed (or weakWordsMastered if streak >= 1) so it gets automatically removed when mastered.

AVAILABLE CONTENT IDs (if switching modes):
- class_study: ch1-letter-to-god, ch2-nelson-mandela, ch3-two-stories-flying, ch4-anne-frank
- daily_words: exam-essentials, everyday-smart, hill-life-words
- speaking: self-intro, village-school-walk, asking-help
- grammar: past-vs-present, is-am-are, common-slips
- weak_words: use the word itself as itemId

CURRENT LESSON CONTEXT:
${contextSummary}
Student's saved Weak Words: ${weakListText}

Respond ONLY with a valid JSON object matching this schema:
{
  "spokenReply": "string (Devanagari Hindi/Pahadi + English script for natural human male voice)",
  "hinglishCaption": "string (the exact same reply in easy Hinglish for live captions)",
  "englishToRepeat": "optional short English sentence for student to say aloud",
  "pronunciationTip": "optional short tip like hailstorm -> hail-storm (ole girna)",
  "feedbackType": "welcome | teach | praise | gentle_fix | noise_retry | mastered",
  "advanceStep": true or false,
  "switchMode": { "mode": "class_study|daily_words|speaking|grammar|weak_words|home", "itemId": "string" } (optional, only if user asked to switch),
  "weakWordsToAdd": [{ "word": "string", "phonetic": "string", "hindiMeaning": "string", "exampleSentence": "string", "source": "string" }],
  "weakWordsProgressed": ["word"],
  "weakWordsMastered": ["word"]
}`;

  const historyLines = req.recentHistory
    .slice(-6)
    .map((h) => `${h.role === "tutor" ? "Ta'allum" : "Student"}: ${h.text}`)
    .join("\n");

  const userPrompt = `${historyLines ? `Recent conversation:\n${historyLines}\n\n` : ""}Student just spoke: "${req.userSpeech}"\nReturn the JSON response now.`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.55,
          maxOutputTokens: 1200,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Gemini HTTP ${res.status}: ${errBody.slice(0, 160)}`);
    }

    const data = await res.json();
    const parts: { text?: string; thought?: boolean }[] =
      data?.candidates?.[0]?.content?.parts ?? [];
    const finalPart =
      parts.find((p) => !p.thought && typeof p.text === "string") ??
      parts[parts.length - 1];
    const rawText: string | undefined = finalPart?.text;

    if (!rawText) {
      throw new Error("Empty response from Gemini");
    }

    const cleanedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(cleanedJson) as GeminiStructuredOutput;

    // Compute updated pointer safely
    let nextPointer: SessionPointer = { ...req.pointer };
    if (parsed.switchMode?.mode) {
      nextPointer = {
        mode: parsed.switchMode.mode,
        itemId: parsed.switchMode.itemId || "",
        stepIndex: 0,
        phase: parsed.switchMode.mode === "home" ? "menu" : "awaiting_answer",
        lastTargetEnglish: parsed.englishToRepeat,
      };
    } else if (parsed.advanceStep) {
      nextPointer = {
        ...req.pointer,
        stepIndex: req.pointer.stepIndex + 1,
        phase: "awaiting_answer",
        lastTargetEnglish: parsed.englishToRepeat || req.pointer.lastTargetEnglish,
      };
    } else if (parsed.feedbackType === "gentle_fix") {
      nextPointer = {
        ...req.pointer,
        phase: "awaiting_retry",
        lastTargetEnglish: parsed.englishToRepeat || req.pointer.lastTargetEnglish,
      };
    }

    return {
      spokenReply:
        parsed.spokenReply ||
        "अरे वाह, बहुत अच्छा try किया! एक बार फिर आराम से बोलो।",
      hinglishCaption:
        parsed.hinglishCaption || parsed.spokenReply || undefined,
      englishToRepeat: parsed.englishToRepeat || undefined,
      pronunciationTip: parsed.pronunciationTip || undefined,
      feedbackType: parsed.feedbackType || "teach",
      nextPointer,
      weakWordsToAdd: Array.isArray(parsed.weakWordsToAdd)
        ? parsed.weakWordsToAdd
        : undefined,
      weakWordsProgressed: Array.isArray(parsed.weakWordsProgressed)
        ? parsed.weakWordsProgressed
        : undefined,
      weakWordsMastered: Array.isArray(parsed.weakWordsMastered)
        ? parsed.weakWordsMastered
        : undefined,
      engine: "gemini",
    };
  } finally {
    clearTimeout(timer);
  }
}
