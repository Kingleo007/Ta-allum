/**
 * Converts common Romanized Hindi / Garhwali / Kumaoni words into clean Devanagari
 * before sending to Indian Male Neural TTS (hi-IN-MadhurNeural / Gemini TTS),
 * while leaving English vocabulary words untouched so both languages sound natural.
 */

const PAHADI_HINDI_MAP: [RegExp, string][] = [
  // Pahadi greetings & phrases (longest first)
  [/\bpailag\s+dajyu\b/gi, "पैलाग दाज्यू"],
  [/\bnamaskar\s+bhula\b/gi, "नमस्कार भुला"],
  [/\bnamaskar\s+bhuli\b/gi, "नमस्कार भुली"],
  [/\bkya\s+bhalu\s+bolya\b/gi, "क्या भलू बोल्या"],
  [/\bbhali\s+baat\s+chha\b/gi, "भली बात छ"],
  [/\bchinta\s+na\s+kara\b/gi, "चिंता ना करा"],
  [/\btension\s+na\s+lyo\b/gi, "टेंशन ना ल्यो"],
  [/\bpailag\b/gi, "पैलाग"],
  [/\bdajyu\b/gi, "दाज्यू"],
  [/\bbhula\b/gi, "भुला"],
  [/\bbhuli\b/gi, "भुली"],
  [/\bbhalu\b/gi, "भलू"],
  [/\bbhali\b/gi, "भली"],
  [/\bchha\b/gi, "छ"],
  [/\bMt\.\s*Dai\b/gi, "दाई"],
  [/\bDai\b/g, "दाई"],

  // Common Hindi conversational words
  [/\bnamaste\b/gi, "नमस्ते"],
  [/\bnamaskar\b/gi, "नमस्कार"],
  [/\bmain\s+hoon\b/gi, "मैं हूँ"],
  [/\bkaise\s+ho\s+aap\b/gi, "कैसे हो आप"],
  [/\baaj\s+kya\s+karna\s+chahte\s+ho\b/gi, "आज क्या करना चाहते हो"],
  [/\bkoi\s+baat\s+nahi\b/gi, "कोई बात नहीं"],
  [/\bbahut\s+badhiya\b/gi, "बहुत बढ़िया"],
  [/\bbahut\s+achha\b/gi, "बहुत अच्छा"],
  [/\bbahut\s+kareeb\b/gi, "बहुत क़रीब"],
  [/\bekdum\s+sahi\b/gi, "एकदम सही"],
  [/\bbilkul\s+sahi\b/gi, "बिल्कुल सही"],
  [/\bbilkul\s+theek\b/gi, "बिल्कुल ठीक"],
  [/\baaram\s+se\b/gi, "आराम से"],
  [/\bek\s+baar\s+phir\b/gi, "एक बार फिर"],
  [/\bek\s+baar\s+aur\b/gi, "एक बार और"],
  [/\bmere\s+saath\s+bolo\b/gi, "मेरे साथ बोलो"],
  [/\bmere\s+peeche\s+bolo\b/gi, "मेरे पीछे बोलो"],
  [/\bshuru\s+karte\s+hain\b/gi, "शुरू करते हैं"],
  [/\baage\s+badhte\s+hain\b/gi, "आगे बढ़ते हैं"],
  [/\byaad\s+rakhna\b/gi, "याद रखना"],
  [/\bka\s+matlab\s+hota\s+hai\b/gi, "का मतलब होता है"],
  [/\bka\s+matlab\s+hai\b/gi, "का मतलब है"],
  [/\bki\s+jagah\b/gi, "की जगह"],
  [/\bshabash\b/gi, "शाबाश"],
  [/\bshaabash\b/gi, "शाबाश"],
  [/\bwaah\b/gi, "वाह"],
  [/\bchalo\b/gi, "चलो"],
  [/\bbolo\b/gi, "बोलो"],
  [/\bbolna\b/gi, "बोलना"],
  [/\bbola\b/gi, "बोला"],
  [/\bbolte\s+hain\b/gi, "बोलते हैं"],
  [/\bsamjhao\b/gi, "समझाओ"],
  [/\bsamajh\s+gaye\b/gi, "समझ गए"],
  [/\bsamajh\s+gaya\b/gi, "समझ गया"],
  [/\bsikhao\b/gi, "सिखाओ"],
  [/\bseekhenge\b/gi, "सीखेंगे"],
  [/\bseekh\s+liya\b/gi, "सीख लिया"],
  [/\bpadhenge\b/gi, "पढ़ेंगे"],
  [/\bpadhna\b/gi, "पढ़ना"],
  [/\bpahadi\b/gi, "पहाड़ी"],
  [/\bpahad\b/gi, "पहाड़"],
  [/\bgaon\b/gi, "गाँव"],
  [/\bfasal\b/gi, "फ़सल"],
  [/\bbaarish\b/gi, "बारिश"],
  [/\bole\b/gi, "ओले"],
  [/\bbhagwan\b/gi, "भगवान"],
  [/\bchithi\b/gi, "चिट्ठी"],
  [/\bkisan\b/gi, "किसान"],
  [/\bkahani\b/gi, "कहानी"],
  [/\bhumare\b/gi, "हमारे"],
  [/\btumhara\b/gi, "तुम्हारा"],
  [/\btumhari\b/gi, "तुम्हारी"],
  [/\btumhare\b/gi, "तुम्हारे"],
  [/\btumne\b/gi, "तुमने"],
  [/\btum\b/gi, "तुम"],
  [/\bmein\b/gi, "में"],
  [/\bhain\b/gi, "हैं"],
  [/\bhai\b/gi, "है"],
  [/\btha\b/gi, "था"],
  [/\bthi\b/gi, "थी"],
  [/\baur\b/gi, "और"],
  [/\bya\b/gi, "या"],
  [/\bab\b/gi, "अब"],
  [/\baaj\b/gi, "आज"],
  [/\bkal\b/gi, "कल"],
  [/\bkyun\b/gi, "क्यूँ"],
  [/\bkya\b/gi, "क्या"],
  [/\bnahi\b/gi, "नहीं"],
  [/\bmat\b/gi, "मत"],
  [/\bhum\b/gi, "हम"],
  [/\bmaine\b/gi, "मैंने"],
  [/\byaani\b/gi, "यानी"],
  [/\bjaise\b/gi, "जैसे"],
  [/\bsirf\b/gi, "सिर्फ़"],
  [/\bbas\b/gi, "बस"],
  [/\bphir\b/gi, "फिर"],
  [/\bhawa\b/gi, "हवा"],
  [/\bawaaz\b/gi, "आवाज़"],
  [/\bshor\b/gi, "शोर"],
  [/\bsawal\b/gi, "सवाल"],
  [/\bjawab\b/gi, "जवाब"],
  [/\bkoshish\b/gi, "कोशिश"],
  [/\bhimmat\b/gi, "हिम्मत"],
  [/\bbharosa\b/gi, "भरोसा"],
  [/\bdarr\b/gi, "डर"],
  [/\bjeet\b/gi, "जीत"],
  [/\bazaadi\b/gi, "आज़ादी"],
  [/\bparivaar\b/gi, "परिवार"],
  [/\bzimmedari\b/gi, "ज़िम्मेदारी"],
  [/\bpakshi\b/gi, "पक्षी"],
  [/\bbhookh\b/gi, "भूख"],
  [/\btoofan\b/gi, "तूफ़ान"],
  [/\braasta\b/gi, "रास्ता"],
  [/\bsabr\b/gi, "सब्र"],
  [/\bchhota\b/gi, "छोटा"],
  [/\bchhoti\b/gi, "छोटी"],
  [/\bagla\b/gi, "अगला"],
  [/\bpehla\b/gi, "पहला"],
  [/\bdoosra\b/gi, "दूसरा"],
  [/\bteesra\b/gi, "तीसरा"],
  [/\btaaki\b/gi, "ताकि"],
  [/\bisse\b/gi, "इसे"],
  [/\bisko\b/gi, "इसको"],
  [/\bhata\s+diya\b/gi, "हटा दिया"],
  [/\bpakka\b/gi, "पक्का"],
  [/\bkhali\b/gi, "ख़ाली"],
  [/\bse\b/gi, "से"],
  [/\bko\b/gi, "को"],
  [/\bki\b/gi, "की"],
  [/\bke\b/gi, "के"],
  [/\bka\b/gi, "का"],
  [/\bpar\b/gi, "पर"],
  [/\btoh\b/gi, "तो"],
  [/\bbhi\b/gi, "भी"],
  [/\bwoh\b/gi, "वो"],
  [/\bye\b/gi, "ये"],
  [/\bkaro\b/gi, "करो"],
  [/\bkarna\b/gi, "करना"],
  [/\bkarte\b/gi, "करते"],
  [/\bkiya\b/gi, "किया"],
  [/\bho\b/gi, "हो"],
  [/\bgaya\b/gi, "गया"],
  [/\bgayi\b/gi, "गई"],
  [/\bgaye\b/gi, "गए"],
];

/**
 * Prepares bilingual text for Indian Male Neural TTS so Hindi & Pahadi words
 * are spoken with natural Devanagari phonetics while English phrases stay crisp.
 */
export function prepareTextForHindiMaleTTS(
  rawText: string,
  preferEnglish = false
): string {
  const cleaned = rawText
    .replace(/[*_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (preferEnglish) {
    return cleaned;
  }

  // Protect quoted English practice sentences (inside "..." or '...') from Hindi word replacement
  const protectedChunks: string[] = [];
  const withPlaceholders = cleaned.replace(/"([^"]{4,})"/g, (match) => {
    const idx = protectedChunks.length;
    protectedChunks.push(match);
    return `__ENG_${idx}__`;
  });

  let converted = withPlaceholders;
  for (const [pattern, devanagari] of PAHADI_HINDI_MAP) {
    converted = converted.replace(pattern, devanagari);
  }

  // Restore protected English sentences
  for (let i = 0; i < protectedChunks.length; i++) {
    converted = converted.replace(`__ENG_${i}__`, protectedChunks[i]);
  }

  return converted;
}
