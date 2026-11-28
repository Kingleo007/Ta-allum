import { GrammarTopic, SpeakingScenario, WordPack } from "@/lib/types";

export const DAILY_WORD_PACKS: WordPack[] = [
  {
    id: "exam-essentials",
    title: "UBSE Exam Power Words",
    hindiTitle: "बोर्ड एग्ज़ाम के ज़रूरी शब्द",
    description: "High-frequency words that show up in Class 10–12 passages & essays",
    words: [
      {
        word: "confidence",
        phonetic: "kon-fi-dens",
        hindiMeaning: "aatmavishwas / khud par bharosa",
        exampleSentence: "Speaking daily builds confidence in English.",
        exampleHindi: "Roz bolne se English mein aatmavishwas badhta hai.",
      },
      {
        word: "determine",
        phonetic: "di-ter-min",
        hindiMeaning: "pakka irada karna / tay karna",
        exampleSentence: "I am determined to pass with good marks.",
        exampleHindi: "Maine achhe marks se pass hone ka pakka irada kiya hai.",
      },
      {
        word: "opportunity",
        phonetic: "op-er-tyoo-ni-tee",
        hindiMeaning: "mauka / avsar",
        exampleSentence: "Education gives us better opportunities.",
        exampleHindi: "Shiksha humein behtar mauke deti hai.",
      },
      {
        word: "struggle",
        phonetic: "strug-ul",
        hindiMeaning: "sangharsh / mehnat",
        exampleSentence: "Every struggle makes us stronger.",
        exampleHindi: "Har sangharsh humein mazboot banata hai.",
      },
    ],
  },
  {
    id: "everyday-smart",
    title: "Everyday Smart Words",
    hindiTitle: "रोज़ बोलने वाले स्मार्ट शब्द",
    description: "Simple words you can actually use in daily conversations",
    words: [
      {
        word: "hesitate",
        phonetic: "hez-i-tayt",
        hindiMeaning: "hichkichana / jhijhakna",
        exampleSentence: "Do not hesitate to ask a question.",
        exampleHindi: "Sawal poochne mein mat hichkichao.",
      },
      {
        word: "improve",
        phonetic: "im-proov",
        hindiMeaning: "sudharna / behtar banana",
        exampleSentence: "I want to improve my spoken English.",
        exampleHindi: "Main apni spoken English behtar banana chahta hoon.",
      },
      {
        word: "grateful",
        phonetic: "grayt-ful",
        hindiMeaning: "shukraguzar / aabhari",
        exampleSentence: "I am grateful to my teachers and parents.",
        exampleHindi: "Main apne teachers aur maa-baap ka shukraguzar hoon.",
      },
      {
        word: "prepare",
        phonetic: "pri-pair",
        hindiMeaning: "taiyari karna",
        exampleSentence: "We prepare for board exams every morning.",
        exampleHindi: "Hum har subah board exams ki taiyari karte hain.",
      },
    ],
  },
  {
    id: "hill-life-words",
    title: "Uttarakhand & Nature Words",
    hindiTitle: "पहाड़ और रोज़मर्रा के शब्द",
    description: "Words to describe your village, mountains, and school journey in English",
    words: [
      {
        word: "valley",
        phonetic: "val-ee",
        hindiMeaning: "ghati (do pahadon ke beech ki jagah)",
        exampleSentence: "My village sits in a green valley.",
        exampleHindi: "Mera gaon ek hari-bhari ghati mein basa hai.",
      },
      {
        word: "steep",
        phonetic: "steep",
        hindiMeaning: "khadi chadhai / tez dhalan",
        exampleSentence: "We climb a steep trail to reach school.",
        exampleHindi: "School pahunchne ke liye hum khadi chadhai chadhte hain.",
      },
      {
        word: "harvest",
        phonetic: "har-vist",
        hindiMeaning: "fasal kaatna",
        exampleSentence: "Families help each other during harvest season.",
        exampleHindi: "Fasal katne ke mausam mein parivaar ek doosre ki madad karte hain.",
      },
      {
        word: "scenic",
        phonetic: "see-nik",
        hindiMeaning: "bahut sundar drishya wala",
        exampleSentence: "Uttarakhand has scenic mountain roads.",
        exampleHindi: "Uttarakhand mein bahut sundar pahadi raaste hain.",
      },
    ],
  },
];

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: "self-intro",
    title: "Self-Introduction",
    hindiTitle: "अपना परिचय (Class / Interview)",
    contextHindi:
      "Maan lo tum kisi naye teacher ya college interview mein apna introduction de rahe ho. 3 aasan steps mein practice karenge!",
    turns: [
      {
        id: "intro-1",
        tutorPromptHindi:
          "Step 1: Apna naam aur tum kaunsi class mein padhte ho, English mein bolo. Jaise: 'My name is Rohan and I study in Class 10.'",
        sampleEnglish: "My name is Rohan and I study in Class 10.",
        expectedKeywords: ["name", "study", "class"],
        tipHindi: "Yaad rakhna: 'Myself Rohan' galat hota hai — hamesha 'My name is...' ya 'I am...' bolo.",
      },
      {
        id: "intro-2",
        tutorPromptHindi:
          "Step 2: Apne gaon ya district ka naam English mein batao. Jaise: 'I am from Pauri Garhwal in Uttarakhand.'",
        sampleEnglish: "I am from Pauri Garhwal in Uttarakhand.",
        expectedKeywords: ["from", "uttarakhand"],
        tipHindi: "Simple aur clear rakho: 'I am from [place] in Uttarakhand.'",
      },
      {
        id: "intro-3",
        tutorPromptHindi:
          "Step 3: Apna sapna ya goal batao — aage kya banna chahte ho? Jaise: 'I want to become a teacher.' ya 'I want to join the Indian Army.'",
        sampleEnglish: "I want to become an engineer and help my family.",
        expectedKeywords: ["want", "become"],
        tipHindi: "'I want to become...' bolkar apna goal confidence se bata sakte ho.",
      },
    ],
  },
  {
    id: "village-school-walk",
    title: "My School & Village Life",
    hindiTitle: "मेरा गाँव और स्कूल का सफर",
    contextHindi:
      "Apne roz ke school ke raaste aur gaon ke baare mein English mein bolne ki practice karte hain — essay aur viva dono mein kaam aayega!",
    turns: [
      {
        id: "walk-1",
        tutorPromptHindi:
          "Pehla sawal: Tum subah kitne baje uthte ho aur school kaise jaate ho? English mein try karo: 'I wake up early and walk to school.'",
        sampleEnglish: "I wake up early and walk four kilometers to school.",
        expectedKeywords: ["wake", "walk", "school"],
        tipHindi: "Daily habit ke liye simple present tense use karte hain: 'I wake up', 'I walk'.",
      },
      {
        id: "walk-2",
        tutorPromptHindi:
          "Doosra sawal: Tumhare gaon ki sabse achhi baat kya hai? Try karo: 'My village is peaceful and surrounded by mountains.'",
        sampleEnglish: "My village is peaceful and surrounded by mountains.",
        expectedKeywords: ["village", "mountains"],
        tipHindi: "'Surrounded by mountains' (pahadon se ghira hua) ek bahut sundar English phrase hai!",
      },
      {
        id: "walk-3",
        tutorPromptHindi:
          "Teesra sawal: School se aakar shaam ko tum kya karte ho? Try karo: 'In the evening, I help my parents and study.'",
        sampleEnglish: "In the evening, I help my parents and study.",
        expectedKeywords: ["help", "study"],
        tipHindi: "Short, clean sentences best hote hain — lamba sentence banane ki jaldi nahi karni.",
      },
    ],
  },
  {
    id: "asking-help",
    title: "Polite English (Asking Help)",
    hindiTitle: "मदद माँगना और विनम्र बोलना",
    contextHindi:
      "Office, station, ya teacher se izzat ke saath English mein madad maangna seekhte hain.",
    turns: [
      {
        id: "help-1",
        tutorPromptHindi:
          "Agar teacher se koi topic dobara samajhna ho, toh politely English mein kaise bologe? Hint: 'Excuse me sir, could you please explain this again?'",
        sampleEnglish: "Excuse me sir, could you please explain this again?",
        expectedKeywords: ["please", "explain", "again"],
        tipHindi: "'Could you please...' sabse polite tareeka hai kisi se kuch poochne ka.",
      },
      {
        id: "help-2",
        tutorPromptHindi:
          "Agar kisi naye shehar mein bus stand ka raasta poochna ho, toh English mein bolo: 'Excuse me, where is the bus stand?'",
        sampleEnglish: "Excuse me, where is the bus stand?",
        expectedKeywords: ["excuse", "where", "bus"],
        tipHindi: "Shuru mein 'Excuse me' bolne se saamne wala dhyan se sunta hai.",
      },
    ],
  },
];

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: "past-vs-present",
    title: "Past vs Present Tense (Easy Trick)",
    hindiTitle: "बीता हुआ कल (Past) और आज (Present)",
    ruleSimpleHindi:
      "Bahut aasan rule hai: jo kaam roz hota hai usme verb ka first form lagta hai (write, go, play). Jo kaam kal ya pehle ho chuka, usme second form lagta hai (wrote, went, played). Aur 'did' lagne par phir se first form aa jaata hai — jaise 'I did not go', kabhi 'did not went' nahi!",
    examples: [
      {
        wrong: "Yesterday I go to school.",
        right: "Yesterday I went to school.",
        whyHindi: "Yesterday matlab kal (past), isliye 'go' ki jagah 'went' aayega.",
      },
      {
        wrong: "He didn't went to market.",
        right: "He didn't go to market.",
        whyHindi: "'Didn't' pehle se past bata raha hai, toh uske baad hamesha 'go' aata hai.",
      },
    ],
    practiceDrills: [
      {
        id: "g-past-1",
        questionHindi:
          "Is Hindi line ko English mein bolo: 'Kal maine ek letter likha.' Hint: 'write' ka past form 'wrote' hota hai.",
        targetEnglish: "Yesterday I wrote a letter.",
        expectedKeywords: ["yesterday", "wrote", "letter"],
        commonMistakePattern: "\\bwrite\\b",
        correctionHindi:
          "Bahut kareeb! Bas kal ki baat hai toh 'write' ki jagah past form 'wrote' bolte hain.",
      },
      {
        id: "g-past-2",
        questionHindi:
          "Ab ye try karo: 'Woh kal school nahi gaya.' Yaad rakhna: 'didn't' ke saath 'went' nahi, 'go' aata hai!",
        targetEnglish: "He did not go to school yesterday.",
        expectedKeywords: ["did", "go", "school"],
        commonMistakePattern: "didn'?t\\s+went|did\\s+not\\s+went",
        correctionHindi:
          "Chhota sa rule yaad rakho: 'did not' ke saath hamesha 'go' lagta hai, 'went' nahi!",
      },
    ],
  },
  {
    id: "is-am-are",
    title: "Is / Am / Are & Was / Were",
    hindiTitle: "Is, Am, Are और Was, Were का सही उपयोग",
    ruleSimpleHindi:
      "Simple formula: 'I' ke saath 'am' (past mein 'was'). Ek insaan (He, She, It, Rohan) ke saath 'is' (past mein 'was'). Zyada log ya 'You, We, They' ke saath 'are' (past mein 'were').",
    examples: [
      {
        wrong: "My friends is playing.",
        right: "My friends are playing.",
        whyHindi: "'Friends' ek se zyada hain (plural), isliye 'are' lagega.",
      },
      {
        wrong: "We was walking home.",
        right: "We were walking home.",
        whyHindi: "'We' ke saath past mein 'were' lagta hai.",
      },
    ],
    practiceDrills: [
      {
        id: "g-be-1",
        questionHindi:
          "English mein bolo: 'Mere dost school ja rahe hain.' Hint: 'My friends' plural hai toh 'is' nahi, 'are' lagega.",
        targetEnglish: "My friends are going to school.",
        expectedKeywords: ["friends", "are", "school"],
        commonMistakePattern: "friends\\s+is",
        correctionHindi: "'Friends' ek se zyada hain, isliye 'is' ki jagah 'are' bolenge.",
      },
      {
        id: "g-be-2",
        questionHindi:
          "Ab past mein try karo: 'Kal hum exam ki taiyari kar rahe the.' Hint: 'We were preparing...'",
        targetEnglish: "Yesterday we were preparing for the exam.",
        expectedKeywords: ["we", "were", "exam"],
        commonMistakePattern: "we\\s+was",
        correctionHindi: "'We' ke saath past mein 'was' nahi, 'were' lagta hai.",
      },
    ],
  },
  {
    id: "common-slips",
    title: "3 Common Mistakes Fixed Forever",
    hindiTitle: "3 आम गलतियाँ जो हर कोई करता है",
    ruleSimpleHindi:
      "Ye teen mistakes theek kar li toh tumhari English turant smart lagegi: (1) 'Myself Ravi' ki jagah 'I am Ravi' bolo. (2) 'I am live in Almora' ki jagah 'I live in Almora' bolo. (3) 'I didn't knew' ki jagah 'I didn't know' bolo.",
    examples: [
      {
        wrong: "I am live in Almora.",
        right: "I live in Almora.",
        whyHindi: "Rehne ki habit ke liye seedha 'I live' bolte hain, beech mein 'am' nahi aata.",
      },
      {
        wrong: "Myself Kavita.",
        right: "My name is Kavita.",
        whyHindi: "'Myself' se sentence shuru nahi karte — 'I am' ya 'My name is' sahi hai.",
      },
    ],
    practiceDrills: [
      {
        id: "g-fix-1",
        questionHindi:
          "Isko sahi English mein bolo: 'Main Uttarakhand mein rehta hoon.' (Dhyan dena: 'I am live' mat bolna!)",
        targetEnglish: "I live in Uttarakhand.",
        expectedKeywords: ["live", "uttarakhand"],
        commonMistakePattern: "i\\s+am\\s+live",
        correctionHindi:
          "Shabash try kiya! Bas 'I am live' nahi bolte — seedha 'I live in Uttarakhand' bolo.",
      },
      {
        id: "g-fix-2",
        questionHindi:
          "Ab ye sahi karo: 'Mujhe answer nahi pata tha.' Hint: 'I did not know the answer.'",
        targetEnglish: "I did not know the answer.",
        expectedKeywords: ["did", "know", "answer"],
        commonMistakePattern: "didn'?t\\s+knew|did\\s+not\\s+knew",
        correctionHindi:
          "Remember: 'did not' ke baad 'knew' nahi, 'know' aata hai — 'I did not know the answer.'",
      },
    ],
  },
];
