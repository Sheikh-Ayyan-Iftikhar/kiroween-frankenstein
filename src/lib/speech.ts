// Thin wrappers over browser speech APIs with capability checks.
/* eslint-disable @typescript-eslint/no-explicit-any */
export const sttSupported = () => typeof window !== "undefined" && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
export const ttsSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

export function createRecognizer(onText: (t: string) => void, onError: (m: string) => void, onEnd: () => void) {
  const R = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!R) return null;
  const r = new R();
  r.continuous = true; r.interimResults = false; r.lang = "en-US";
  r.onresult = (e: any) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim()); };
  r.onerror = (e: any) => onError(e.error === "not-allowed" ? "Microphone permission was denied." : `Recognition error: ${e.error}`);
  r.onend = onEnd;
  return r;
}
