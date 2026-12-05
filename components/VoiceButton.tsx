"use client";
import { useEffect, useRef, useState } from "react";

export default function VoiceButton({ text }: { text: string }) {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [playingText, setPlayingText] = useState<string | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const speech = window.speechSynthesis;
    const current = utteranceRef;
    return () => {
      if (current.current) {
        current.current = null;
        speech?.cancel();
      }
    };
  }, [text]);

  function toggle() {
    const speech = window.speechSynthesis;
    if (!speech || typeof SpeechSynthesisUtterance === "undefined") {
      setAvailable(false);
      return;
    }
    if (utteranceRef.current) {
      utteranceRef.current = null;
      speech.cancel();
      setPlayingText(null);
      return;
    }
    setError(false);
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = speech.getVoices();
    const english = voices.find((voice) => /^en-US$/i.test(voice.lang)) ??
      voices.find((voice) => /^en(?:-|$)/i.test(voice.lang));
    if (english) utterance.voice = english;
    utterance.lang = english?.lang ?? "en-US";
    utterance.rate = 1;
    const finish = (failed: boolean) => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setPlayingText(null);
      if (failed) setError(true);
    };
    utterance.onend = () => finish(false);
    utterance.onerror = () => finish(true);
    utteranceRef.current = utterance;
    setPlayingText(text);
    speech.speak(utterance);
  }

  return (
    <div>
      <button type="button" className="rounded border px-3 py-1" onClick={toggle} disabled={!text.trim() || available === false}>
        {playingText === text ? "⏹ Stop explanation" : "🔊 Read explanation"}
      </button>
      {available === false && <p role="status">Speech playback isn’t available in this browser.</p>}
      {error && <p role="status">Speech playback failed. You can still read the explanation above.</p>}
    </div>
  );
}
