"use client";

import { useState } from "react";
import { StandupRecord } from "@/lib/types";
import StandupForm from "./components/StandupForm";
import HistoryFeed from "./components/HistoryFeed";

interface HomeClientProps {
  initialStandups: StandupRecord[];
}

export default function HomeClient({ initialStandups }: HomeClientProps) {
  const [standups, setStandups] = useState<StandupRecord[]>(initialStandups);

  function handleNewStandup(record: StandupRecord) {
    setStandups((prev) => [record, ...prev]);
  }

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon">⚡</div>
            <span className="logo-text">
              standup<span>.bot</span>
            </span>
          </div>
          <span className="header-badge">AI-POWERED · v1.0</span>
        </div>
      </header>

      {/* ── Main ── */}
      <main>
        <div className="main-grid">
          {/* Left — Input */}
          <div className="left-panel">
            <StandupForm onNewStandup={handleNewStandup} />
          </div>

          {/* Right — History */}
          <div className="right-panel">
            <HistoryFeed records={standups} />
          </div>
        </div>
      </main>
    </div>
  );
}
