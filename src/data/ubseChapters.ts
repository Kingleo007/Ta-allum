import { UbseChapter } from "@/lib/types";

/**
 * Real Uttarakhand Board (UBSE) Class 10 English — First Flight (NCERT/SCERT)
 * Broken into short, 20-30 second eyes-free audio steps for mountain walks & chores.
 */
export const UBSE_CHAPTERS: UbseChapter[] = [
  {
    id: "ch1-letter-to-god",
    number: 1,
    title: "A Letter to God",
    author: "G. L. Fuentes",
    book: "First Flight (UBSE Class 10)",
    className: "Class 10",
    shortHindiIntro:
      "Ye kahani ek pahadi kisan Lencho ki hai, jiski fasal ole girne se barbad ho jaati hai aur woh bhagwan ko chithi likhta hai.",
    steps: [
      {
        id: "ch1-s1",
        title: "Lencho's Hill Farm & The Hailstorm",
        hindiExplain:
          "Lencho ka ghar ek pahadi ki choti par tha — jaise humare Uttarakhand ke gaon mein seedhidar khet hote hain. Usse makke ki fasal ke liye bas thodi baarish chahiye thi, par baarish ke saath bade-bade ole yaani 'hailstorm' gir gaye aur poori fasal safed namak jaisi barbad ho gayi.",
        localExample:
          "Jaise pahad mein achanak ole girne se kheti kharab ho jaati hai, bilkul waisa hi Lencho ke saath hua.",
        keyWords: [
          {
            word: "crest",
            phonetic: "krest",
            hindiMeaning: "pahadi ki sabse upar wali choti",
            exampleSentence: "Lencho's house sat on the crest of a low hill.",
            exampleHindi: "Lencho ka ghar ek chhoti pahadi ki choti par tha.",
          },
          {
            word: "hailstorm",
            phonetic: "hail-storm",
            hindiMeaning: "ole girna / olavrishti",
            exampleSentence: "The hailstorm destroyed Lencho's corn crop.",
            exampleHindi: "Olon ne Lencho ki makke ki fasal barbad kar di.",
          },
        ],
        promptQuestionHindi:
          "Ab tum English mein ek chhoti line bolo: Lencho ki fasal kisne kharab ki? Hint: 'The hailstorm destroyed...'",
        targetEnglishHint: "The hailstorm destroyed Lencho's crop.",
        expectedKeywords: ["hailstorm", "destroyed", "crop"],
        modelAnswer: "The hailstorm destroyed Lencho's crop.",
      },
      {
        id: "ch1-s2",
        title: "Letter to God & Postmaster's Kindness",
        hindiExplain:
          "Fasal kharab hone ke baad bhi Lencho ne himmat nahi haari. Usse bhagwan par poora bharosa yaani 'faith' tha. Usne bhagwan ko chithi likh kar 100 pesos maange. Postmaster ek hasmukh aur dayaalu aadmi tha — usne Lencho ka bharosa bachane ke liye khud aur staff se milkar 70 pesos jama karke bhej diye.",
        localExample:
          "Postmaster ne bina apna naam bataye madad ki — isse 'charity' yaani daan aur insaaniyat kehte hain.",
        keyWords: [
          {
            word: "faith",
            phonetic: "fayth",
            hindiMeaning: "pakka bharosa / vishwas",
            exampleSentence: "Lencho had deep faith in God.",
            exampleHindi: "Lencho ko bhagwan par gehra bharosa tha.",
          },
          {
            word: "amiable",
            phonetic: "ay-mee-uh-bul",
            hindiMeaning: "milansar aur hasmukh",
            exampleSentence: "The postmaster was a fat, amiable fellow.",
            exampleHindi: "Postmaster ek mota, milansar aadmi tha.",
          },
        ],
        promptQuestionHindi:
          "Ab English mein bolo: Lencho ne bhagwan ko chithi kyun likhi? Hint: 'He wrote a letter to God for...'",
        targetEnglishHint: "He wrote a letter to God for money.",
        expectedKeywords: ["wrote", "letter", "god"],
        modelAnswer: "He wrote a letter to God for money.",
      },
      {
        id: "ch1-s3",
        title: "The Irony at the End",
        hindiExplain:
          "Jab Lencho ne lifafa khola toh usme 100 ki jagah 70 pesos nikle. Usse laga bhagwan galti nahi kar sakte, zaroor post office walon ne baaki 30 pesos chura liye! Usne unhe 'bunch of crooks' yaani thagon ka tola bol diya. Yahi kahani ki 'irony' hai — jin logon ne madad ki, unhi par shaq kar liya!",
        localExample:
          "Board exam mein 'irony of the story' sabse zyada poocha jaata hai — yaad rakhna: helpers ko hi thief samajh liya.",
        keyWords: [
          {
            word: "irony",
            phonetic: "eye-ruh-nee",
            hindiMeaning: "ulta hona / vidambana",
            exampleSentence: "The irony is that Lencho blamed the people who helped him.",
            exampleHindi: "Vidambana ye hai ki Lencho ne unhi par ilzaam lagaya jinhone madad ki.",
          },
          {
            word: "crooks",
            phonetic: "kruks",
            hindiMeaning: "beimaan log / thag",
            exampleSentence: "Lencho called the post office employees a bunch of crooks.",
            exampleHindi: "Lencho ne post office walon ko beimaan logon ka tola kaha.",
          },
        ],
        promptQuestionHindi:
          "Last sawal English mein bolo: Lencho ne post office employees ko kya kaha? Hint: 'Lencho called them a bunch of...'",
        targetEnglishHint: "Lencho called them a bunch of crooks.",
        expectedKeywords: ["called", "bunch", "crooks"],
        modelAnswer: "Lencho called them a bunch of crooks.",
      },
    ],
  },
  {
    id: "ch2-nelson-mandela",
    number: 2,
    title: "Nelson Mandela: Long Walk to Freedom",
    author: "Nelson Mandela",
    book: "First Flight (UBSE Class 10)",
    className: "Class 10",
    shortHindiIntro:
      "Ye chapter South Africa ke pehle black President Nelson Mandela ki azaadi ki ladai aur himmat ke asli matlab par hai.",
    steps: [
      {
        id: "ch2-s1",
        title: "Ending Apartheid (10 May 1994)",
        hindiExplain:
          "10 May 1994 ko South Africa mein pehli baar bina bhedbhaav ki sarkar bani aur Nelson Mandela President bane. Isse pehle wahan 'apartheid' yaani rang ke aadhar par bhedbhaav chalta tha. Mandela ne kaha ab is zameen par kabhi koi kisi par atyachaar yaani 'oppression' nahi karega.",
        localExample:
          "Jaise humare desh mein 15 August ko azaadi ka din manaya jaata hai, waisa hi bada din South Africa ke liye 10 May tha.",
        keyWords: [
          {
            word: "apartheid",
            phonetic: "uh-par-tide",
            hindiMeaning: "rang ke aadhar par bhedbhaav",
            exampleSentence: "Mandela fought against apartheid in South Africa.",
            exampleHindi: "Mandela ne South Africa mein rangbhed ke khilaf ladai ladi.",
          },
          {
            word: "oppression",
            phonetic: "uh-presh-un",
            hindiMeaning: "atyachaar / dabana",
            exampleSentence: "They finally got freedom from oppression.",
            exampleHindi: "Unhe aakhirkaar atyachaar se azaadi mil gayi.",
          },
        ],
        promptQuestionHindi:
          "Ab English mein bolo: Nelson Mandela kis cheez ke khilaf lade? Hint: 'Mandela fought against...'",
        targetEnglishHint: "Mandela fought against apartheid.",
        expectedKeywords: ["mandela", "fought", "apartheid"],
        modelAnswer: "Mandela fought against apartheid.",
      },
      {
        id: "ch2-s2",
        title: "True Meaning of Courage",
        hindiExplain:
          "Mandela ne ek bahut khoobsurat baat kahi: 'Courage' yaani himmat ka matlab ye nahi ki insaan ko darr na lage. Himmat ka asli matlab hai darr par jeet paana — 'triumph over fear'. Bahadur woh nahi jisko darr nahi lagta, bahadur woh hai jo darr ko hara de.",
        localExample:
          "Jaise English bolne mein shuru mein sabko darr lagta hai, par darr ke bawajood bolna hi asli courage hai!",
        keyWords: [
          {
            word: "courage",
            phonetic: "kuh-rij",
            hindiMeaning: "himmat / saahas",
            exampleSentence: "Courage is the triumph over fear.",
            exampleHindi: "Himmat darr par jeet paane ko kehte hain.",
          },
          {
            word: "triumph",
            phonetic: "try-umf",
            hindiMeaning: "badi jeet / vijay",
            exampleSentence: "True courage means triumph over fear.",
            exampleHindi: "Asli himmat ka matlab darr par jeet hai.",
          },
        ],
        promptQuestionHindi:
          "Ye UBSE exam ka favourite question hai! English mein bolo: Mandela ke according courage kya hai?",
        targetEnglishHint: "Courage is the triumph over fear.",
        expectedKeywords: ["courage", "triumph", "fear"],
        modelAnswer: "Courage is the triumph over fear.",
      },
      {
        id: "ch2-s3",
        title: "Twin Obligations",
        hindiExplain:
          "Mandela kehte hain har insaan ke jeevan mein do zimmedariyan yaani 'twin obligations' hoti hain. Pehli: apne parivaar — maa-baap, biwi, bachon ke prati. Doosri: apne samaj aur desh ke prati. Azaad desh mein dono nibha sakte hain, par gulami mein dono saath nibhana mushkil tha.",
        localExample:
          "Humare pahad mein bhi log parivaar ki zimmedari aur desh seva — dono ko barabar maante hain.",
        keyWords: [
          {
            word: "obligation",
            phonetic: "ob-li-gay-shun",
            hindiMeaning: "farz / zimmedari",
            exampleSentence: "Every person has twin obligations in life.",
            exampleHindi: "Har insaan ke jeevan mein do zimmedariyan hoti hain.",
          },
          {
            word: "dignity",
            phonetic: "dig-ni-tee",
            hindiMeaning: "izzat / samman",
            exampleSentence: "Everyone deserves to live with dignity.",
            exampleHindi: "Har kisi ko izzat se jeene ka haq hai.",
          },
        ],
        promptQuestionHindi:
          "English mein bolo: Har insaan ki do obligations kiske prati hoti hain? Hint: 'One to family and one to...'",
        targetEnglishHint: "One to his family and one to his country.",
        expectedKeywords: ["family", "country"],
        modelAnswer: "One to his family and one to his country.",
      },
    ],
  },
  {
    id: "ch3-two-stories-flying",
    number: 3,
    title: "Two Stories About Flying",
    author: "Liam O'Flaherty & Frederick Forsyth",
    book: "First Flight (UBSE Class 10)",
    className: "Class 10",
    shortHindiIntro:
      "Is chapter mein do kahaniyan hain — ek chhote samudri pakshi ki pehli udaan aur doosri toofan mein fasse ek pilot ki.",
    steps: [
      {
        id: "ch3-s1",
        title: "The Young Seagull's Fear",
        hindiExplain:
          "Pehli kahani mein ek chhota seagull pakshi chattan ke kinare yaani 'ledge' par akela baitha tha. Uske bhai-behan udna seekh chuke the, par usse lagta tha uske pankh uska saath nahi denge. Is darr ko 'cowardice' yaani kayarta kehte hain.",
        localExample:
          "Jab hum pehli baar stage par ya English mein bolte hain, tab bhi aisa hi lagta hai ki kahin galti na ho jaye.",
        keyWords: [
          {
            word: "ledge",
            phonetic: "lej",
            hindiMeaning: "chattan ka ubhra hua kinara",
            exampleSentence: "The young seagull stood alone on the ledge.",
            exampleHindi: "Chhota seagull chattan ke kinare akela khada tha.",
          },
          {
            word: "plunge",
            phonetic: "plunj",
            hindiMeaning: "neeche chhalaang lagana",
            exampleSentence: "He was afraid to take the plunge.",
            exampleHindi: "Woh neeche chhalaang lagane se darr raha tha.",
          },
        ],
        promptQuestionHindi:
          "English mein bolo: Chhota seagull kyun nahi ud paa raha tha? Hint: 'He was afraid to...'",
        targetEnglishHint: "He was afraid to fly.",
        expectedKeywords: ["afraid", "fly"],
        modelAnswer: "He was afraid to fly.",
      },
      {
        id: "ch3-s2",
        title: "Hunger Pushes Him to Fly",
        hindiExplain:
          "24 ghante bhookha rehne ke baad uski maa chonch mein machhli ka tukda lekar paas aayi par uske haath mein nahi diya. Bhookh se paagal hokar — 'maddened by hunger' — usne machhli par jhapatta maara aur neeche girne laga. Achanak uske pankh khul gaye aur woh hawa mein 'soaring' yaani ooncha udne laga!",
        localExample:
          "Zaroorat aur pehla kadam hi darr ko khatam kar deta hai.",
        keyWords: [
          {
            word: "maddened",
            phonetic: "mad-und",
            hindiMeaning: "bhookh ya gusse se bechain ho jana",
            exampleSentence: "Maddened by hunger, he dived at the fish.",
            exampleHindi: "Bhookh se bechain hokar usne machhli par jhapatta maara.",
          },
          {
            word: "soaring",
            phonetic: "sor-ing",
            hindiMeaning: "aasman mein ooncha udna",
            exampleSentence: "Soon he was soaring high in the sky.",
            exampleHindi: "Jaldi hi woh aasman mein ooncha udne laga.",
          },
        ],
        promptQuestionHindi:
          "Ab English mein bolo: Seagull ko aakhirkaar udne ke liye kis cheez ne majboor kiya? Hint: 'Hunger made him...'",
        targetEnglishHint: "Hunger made him fly.",
        expectedKeywords: ["hunger", "fly"],
        modelAnswer: "Hunger made him fly.",
      },
      {
        id: "ch3-s3",
        title: "The Black Aeroplane Mystery",
        hindiExplain:
          "Doosri kahani mein ek pilot apna purana Dakota plane England le ja raha tha. Raaste mein kaale toofani badal aa gaye, uska 'compass' aur radio band ho gaya. Tabhi ek rahasyamayi — 'mysterious' — kala plane aaya aur usse safely runway tak le gaya. Par control room mein radar par koi doosra plane tha hi nahi!",
        localExample:
          "Kahani ka sabse bada sawal yahi rehta hai ki woh black aeroplane wala pilot kaun tha.",
        keyWords: [
          {
            word: "compass",
            phonetic: "kum-pus",
            hindiMeaning: "disha batane wala yantra",
            exampleSentence: "His compass stopped working inside the storm.",
            exampleHindi: "Toofan ke andar uska compass kaam karna band kar gaya.",
          },
          {
            word: "mysterious",
            phonetic: "mis-tee-ree-us",
            hindiMeaning: "rahasyamayi / jiska pata na chale",
            exampleSentence: "A mysterious black aeroplane guided the pilot.",
            exampleHindi: "Ek rahasyamayi kaale plane ne pilot ko raasta dikhaya.",
          },
        ],
        promptQuestionHindi:
          "English mein bolo: Toofan mein pilot ko kisne raasta dikhaya? Hint: 'A mysterious black aeroplane helped...'",
        targetEnglishHint: "A mysterious black aeroplane helped the pilot.",
        expectedKeywords: ["black", "aeroplane", "pilot"],
        modelAnswer: "A mysterious black aeroplane helped the pilot.",
      },
    ],
  },
  {
    id: "ch4-anne-frank",
    number: 4,
    title: "From the Diary of Anne Frank",
    author: "Anne Frank",
    book: "First Flight (UBSE Class 10)",
    className: "Class 10",
    shortHindiIntro:
      "Ye 13 saal ki ladki Anne Frank ki asli diary ka hissa hai — jisme woh apni class aur maths teacher Mr. Keesing ka mazedar kissa batati hai.",
    steps: [
      {
        id: "ch4-s1",
        title: "Paper Has More Patience Than People",
        hindiExplain:
          "Anne Frank ke paas doston ki kami nahi thi, par aisa koi pakka dost nahi tha jisse woh apne dil ki har baat 'confide' yaani share kar sake. Isliye usne apni diary ko dost banaya aur uska naam 'Kitty' rakha. Woh kehti hai: kagaz mein logon se zyada sabr — 'patience' — hota hai.",
        localExample:
          "Diary bina judge kiye saari baatein sun leti hai — bilkul waise hi jaise Ta'allum bina judge kiye tumhari English sunta hai.",
        keyWords: [
          {
            word: "patience",
            phonetic: "pay-shuns",
            hindiMeaning: "sabr / dhairya",
            exampleSentence: "Paper has more patience than people.",
            exampleHindi: "Kagaz mein logon se zyada sabr hota hai.",
          },
          {
            word: "confide",
            phonetic: "kun-fyde",
            hindiMeaning: "dil ki baat bharose se batana",
            exampleSentence: "Anne could confide everything in her diary.",
            exampleHindi: "Anne apni diary ko dil ki har baat bata sakti thi.",
          },
        ],
        promptQuestionHindi:
          "English mein bolo: Anne ne apni diary ka kya naam rakha tha? Hint: 'Anne named her diary...'",
        targetEnglishHint: "Anne named her diary Kitty.",
        expectedKeywords: ["diary", "kitty"],
        modelAnswer: "Anne named her diary Kitty.",
      },
      {
        id: "ch4-s2",
        title: "Mr. Keesing & The Chatterbox Essay",
        hindiExplain:
          "Anne class mein bahut bolti thi, toh unke maths teacher Mr. Keesing gussa ho gaye aur saza mein 'A Chatterbox' par essay likhne ko diya. Anne ne smart jawab likha ki zyada bolna students ka gun hai aur ye usse apni maa se virasat mein yaani 'inherited' mila hai!",
        localExample:
          "Saza milne par bhi Anne ne rote hue nahi, samajhdari aur humor se jawab diya.",
        keyWords: [
          {
            word: "chatterbox",
            phonetic: "chat-er-boks",
            hindiMeaning: "bahut zyada baat karne wala",
            exampleSentence: "Mr. Keesing called Anne a chatterbox.",
            exampleHindi: "Mr. Keesing ne Anne ko bahut bolne wali kaha.",
          },
          {
            word: "inherited",
            phonetic: "in-her-i-tid",
            hindiMeaning: "maa-baap se virasat mein mila hua",
            exampleSentence: "Anne joked that talking was an inherited trait.",
            exampleHindi: "Anne ne mazaak mein kaha ki bolna usse virasat mein mila hai.",
          },
        ],
        promptQuestionHindi:
          "English mein bolo: Mr. Keesing Anne se kyun naraz the? Hint: 'Because Anne talked too much in...'",
        targetEnglishHint: "Because Anne talked too much in class.",
        expectedKeywords: ["talked", "class"],
        modelAnswer: "Because Anne talked too much in class.",
      },
    ],
  },
];
