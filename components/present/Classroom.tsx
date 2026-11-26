"use client";

import { useState } from "react";
import type { Deck } from "@/lib/slides";
import type { RoomCredentials } from "@/lib/rooms/types";
import SessionSetup from "./SessionSetup";
import Presenter from "./Presenter";

interface Session {
  credentials: RoomCredentials;
  deck: Deck | null;
  title: string;
  language: string;
}

export default function Classroom() {
  const [session, setSession] = useState<Session | null>(null);

  if (!session) return <SessionSetup onReady={setSession} />;

  return <Presenter {...session} />;
}
