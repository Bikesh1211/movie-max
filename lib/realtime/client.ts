"use client";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type SyncEventType = "play" | "pause" | "seek" | "host-sync" | "host-change" | "party-ended";

export interface SyncEvent {
  type: SyncEventType;
  userId: string;
  timestamp: number;
  position?: number;
}

export function getPartyChannel(partyId: string) {
  return supabase.channel(`watch-party:${partyId}`, {
    config: {
      broadcast: { self: true },
      presence: { key: "participants" },
    },
  });
}

export { supabase };
