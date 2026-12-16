export type LocalRecognition = {
  lang: string;
  processLocally: boolean;
  onresult: ((event: {results: ArrayLike<ArrayLike<{transcript: string}>>})=>void) | null;
  onerror: ((event: {error: string})=>void) | null;
  onend: (()=>void) | null;
  start(): void;
  abort(): void;
};
type Options = {langs: string[]; processLocally: true};
type RecognitionClass = {
  new(): LocalRecognition;
  available?(options: Options): Promise<string>;
  install?(options: Options): Promise<boolean>;
};

export const voiceLanguage = process.env.NEXT_PUBLIC_EVA_VOICE_LANGUAGE || "en-US";
export function recognitionSupport() {
  const browser = window as Window & { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };
  const recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition;
  return recognition?.available && recognition.install && "processLocally" in recognition.prototype ? recognition : null;
}

export function preferredVoice(voices: SpeechSynthesisVoice[]) {
  const offline = voices.filter(voice=>voice.localService);
  const language = voiceLanguage.split("-")[0];
  const sameLanguage = offline.filter(voice=>voice.lang.toLowerCase().startsWith(language.toLowerCase()));
  const configured = process.env.NEXT_PUBLIC_EVA_VOICE_NAME?.toLowerCase();
  return (configured ? sameLanguage.find(voice=>voice.name.toLowerCase()===configured) : undefined)
    ?? sameLanguage.find(voice=>/female|zira|jenny|samantha|aria|sonia|susan|serena|veena|tessa|karen/i.test(voice.name))
    ?? sameLanguage.find(voice=>voice.lang===voiceLanguage)
    ?? sameLanguage[0];
}
