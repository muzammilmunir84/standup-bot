import { supabaseAdmin } from "@/lib/supabase";
import { StandupRecord } from "@/lib/types";
import HomeClient from "./HomeClient";

async function getStandups(): Promise<StandupRecord[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from("standups")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Failed to load standups:", error.message);
      return [];
    }

    return data ?? [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const initialStandups = await getStandups();

  return <HomeClient initialStandups={initialStandups} />;
}
