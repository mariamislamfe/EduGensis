"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createSpeaker, isSpeechSupported } from "@/lib/speech/engines";
import type { SpeakOptions, Speaker, SpeechSegment, VoiceOption } from "@/lib/speech/types";

export function useSpeaker() {
  const speakerRef = useRef<Speaker | null>(null);
  const requestRef = useRef(0);

  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  const [voices, setVoices] = useState<VoiceOption[]>([]);

  useEffect(() => {
    const speaker = createSpeaker();
    speakerRef.current = speaker;
    setSupported(isSpeechSupported());
    speaker.listVoices().then(setVoices);

    return () => speaker.cancel();
  }, []);

  const speak = useCallback(async (segments: SpeechSegment[], options?: SpeakOptions) => {
    const speaker = speakerRef.current;
    if (!speaker) return;

    const request = ++requestRef.current;
    setSpeaking(true);
    await speaker.speak(segments, options);

    // A newer request may have started while this one was being spoken.
    if (request === requestRef.current) setSpeaking(false);
  }, []);

  const cancel = useCallback(() => {
    requestRef.current++;
    speakerRef.current?.cancel();
    setSpeaking(false);
  }, []);

  return { speak, cancel, speaking, supported, voices };
}
