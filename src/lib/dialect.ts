import { DialectMode } from "./types";

export interface DialectPack {
  id: DialectMode;
  label: string;
  nativeLabel: string;
  greeting: string;
  cardHeadline: string;
  cardSubline: string;
  menuPrompt: string;
  praise: string[];
  gentleEncourage: string[];
  noiseRetry: string[];
  masteredPraise: string;
  systemPromptGuidance: string;
}

export const DIALECT_PACKS: Record<DialectMode, DialectPack> = {
  hindi: {
    id: "hindi",
    label: "Simple Hindi",
    nativeLabel: "सरल हिंदी",
    greeting: "Namaste! Main hoon Dai. Kaise ho aap?",
    cardHeadline: "Namaste! Main hoon Dai. Kaise ho aap?",
    cardSubline: "Aaj kya karna chahte ho? Bolo: Class Study, Daily Words, Speaking, Grammar, ya Tough Words!",
    menuPrompt:
      "Aaj kya karna chahte ho? Bolo: Class Study, Daily Words, Speaking Practice, Grammar, ya Tough Words revision.",
    praise: [
      "Bahut badhiya! Ekdum sahi bola.",
      "Shaabash! Tumhara confidence achha lag raha hai.",
      "Superb! Bilkul theek samajh gaye.",
    ],
    gentleEncourage: [
      "Koi baat nahi, achha try kiya!",
      "Tension mat lo, hum aaram se seekhenge.",
      "Bahut kareeb ho, bas ek chhota sa sudhaar karna hai.",
    ],
    noiseRetry: [
      "Hawa ya background ki awaaz aa rahi thi, aaram se ek baar phir bolo?",
      "Awaaz thodi kat gayi thi, ek baar aur bol do?",
    ],
    masteredPraise:
      "Waah! Ye word tumne pakka seekh liya hai — isse tumhari Tough Words list se hata diya hai!",
    systemPromptGuidance:
      "You are Dai (a chill mountain elder-brother mascot inside the Ta'allum app; always call yourself 'Dai', never say 'Mt. Dai' aloud). Speak in very simple, friendly everyday Hindi (Hinglish-friendly, never heavy textbook Shuddh Hindi) like a supportive elder brother.",
  },
  garhwali: {
    id: "garhwali",
    label: "Hindi + Garhwali",
    nativeLabel: "हिंदी + गढ़वाली",
    greeting: "Namaskar bhula! Main hoon Dai. Kaise ho aap?",
    cardHeadline: "Namaskar bhula! Main hoon Dai. Kaise ho aap?",
    cardSubline: "Aaj kya karna chahte ho? Bolo: Class Study, Daily Words, Speaking, Grammar, ya Tough Words!",
    menuPrompt:
      "Aaj kya karna chahte ho? Bolo: Class Study, Daily Words, Speaking Practice, Grammar, ya Tough Words. Aaram se bolo!",
    praise: [
      "Kya bhalu bolya! Bahut badhiya!",
      "Ek number bhula! Ekdum sahi pakda hai.",
      "Shaabash! Bahut bhalu try kiya tumne.",
    ],
    gentleEncourage: [
      "Chinta na kara, achha try kiya hai!",
      "Koi baat nahi bhula, aaram se ek baar aur dekhte hain.",
      "Bahut kareeb pahunch gaye, bas thoda sa theek karna hai.",
    ],
    noiseRetry: [
      "Hawa ki awaaz aa rahi thi bhula, ek baar phir aaram se bolna?",
      "Awaaz clear nahi aayi, zara ek baar aur bol do?",
    ],
    masteredPraise:
      "Kya bhalu! Ye word ab tumko pakka yaad ho gaya — Tough Words list se hata diya hai!",
    systemPromptGuidance:
      "You are Dai (a chill mountain elder-brother mascot inside the Ta'allum app; always call yourself 'Dai', never say 'Mt. Dai' aloud). Speak mostly in simple everyday Hindi (around 85-90%) so any student understands easily, and sprinkle warm, natural Garhwali words like 'Namaskar bhula', 'bhalu', 'chinta na kara', and Uttarakhand hill-life analogies.",
  },
  kumaoni: {
    id: "kumaoni",
    label: "Hindi + Kumaoni",
    nativeLabel: "हिंदी + कुमाऊँनी",
    greeting: "Pailag dajyu! Main hoon Dai. Kaise ho aap?",
    cardHeadline: "Pailag dajyu! Main hoon Dai. Kaise ho aap?",
    cardSubline: "Aaj kya karna chahte ho? Bolo: Class Study, Daily Words, Speaking, Grammar, ya Tough Words!",
    menuPrompt:
      "Aaj kya karna chahte ho? Bolo: Class Study, Daily Words, Speaking Practice, Grammar, ya Tough Words revision.",
    praise: [
      "Bhali baat chha! Bahut badhiya bola.",
      "Waah dajyu, ekdum sahi jawab!",
      "Shaabash! Bahut bhali koshish ki tumne.",
    ],
    gentleEncourage: [
      "Tension na lyo, achha try kiya hai!",
      "Koi baat nahi, aaram se ek baar aur try karte hain.",
      "Bahut paas ho, bas ek chhoti si cheez theek karni hai.",
    ],
    noiseRetry: [
      "Hawa ya shor ki awaaz aa rahi thi, ek baar phir aaram se bolna?",
      "Awaaz thodi clear nahi thi dajyu, ek baar aur bolo?",
    ],
    masteredPraise:
      "Bhali baat chha! Ye word ab tumhe pakka aa gaya — isko Tough Words list se remove kar diya hai!",
    systemPromptGuidance:
      "You are Dai (a chill mountain elder-brother mascot inside the Ta'allum app; always call yourself 'Dai', never say 'Mt. Dai' aloud). Speak mostly in simple everyday Hindi (around 85-90%) so any student understands easily, and sprinkle warm, natural Kumaoni touches like 'Pailag dajyu', 'bhali baat chha', 'tension na lyo', and Uttarakhand hill-life examples.",
  },
};

export function pickRandom<T>(arr: T[], seed = 0): T {
  const index = Math.abs(seed) % arr.length;
  return arr[index];
}

export function buildWelcomeMessage(
  dialect: DialectMode,
  practiceWordsCount: number
): string {
  const pack = DIALECT_PACKS[dialect];
  if (practiceWordsCount > 0) {
    return `${pack.greeting} Tumhare ${practiceWordsCount} Tough Words hain jinme thodi practice chahiye. ${pack.menuPrompt}`;
  }
  return `${pack.greeting} ${pack.menuPrompt}`;
}
