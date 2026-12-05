"use client";
// OWNED BY P3. Contract: reads `text` aloud. Browser speechSynthesis is the guaranteed fallback.
export default function VoiceButton({ text }: { text: string }) {
  return (
    <button
      className="px-3 py-1 border rounded"
      onClick={() => speechSynthesis.speak(new SpeechSynthesisUtterance(text))}
    >
      🔊 Explain to the contractor
    </button>
  );
}
