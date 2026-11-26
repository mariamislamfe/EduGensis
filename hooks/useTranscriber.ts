"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createTranscriber, isTranscriptionSupported } from "@/lib/speech/engines";
import type { Transcriber, TranscriberError, TranscriptChunk } from "@/lib/speech/types";

export function useTranscriber(onChunk: (chunk: TranscriptChunk) => void) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<TranscriberError | null>(null);
  const [supported, setSupported] = useState(true);

  const onChunkRef = useRef(onChunk);
  onChunkRef.current = onChunk;

  const transcriberRef = useRef<Transcriber | null>(null);

  useEffect(() => {
    setSupported(isTranscriptionSupported());

    const transcriber = createTranscriber({
      onChunk: (chunk) => {
        setError(null);
        onChunkRef.current(chunk);
      },
      onListeningChange: setListening,
      onError: setError,
    });

    transcriberRef.current = transcriber;
    return () => transcriber.stop();
  }, []);

  const start = useCallback((language: string) => {
    setError(null);
    transcriberRef.current?.start(language);
  }, []);

  const stop = useCallback(() => transcriberRef.current?.stop(), []);

  return { listening, error, supported, start, stop };
}
