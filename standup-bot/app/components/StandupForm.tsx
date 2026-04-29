"use client";

import { useState } from "react";
import { StandupRecord } from "@/lib/types";
import FormattedOutput from "./FormattedOutput";

interface StandupFormProps {
  onNewStandup: (record: StandupRecord) => void;
}

export default function StandupForm({ onNewStandup }: StandupFormProps) {
  const [rawInput, setRawInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<StandupRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const maxLength = 1200;

  async function handleSubmit() {
    if (!rawInput.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/standup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw_input: rawInput }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Something went wrong.");
      }

      setResult(json.data);
      onNewStandup(json.data);
      setRawInput("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleSubmit();
    }
  }

  return (
    <div>
      <p className="panel-label">// standup input</p>
      <h2 className="section-title">What did you work on?</h2>
      <p className="section-sub">
        Dump your raw thoughts — AI will structure it for you.
      </p>

      <div className="textarea-wrapper">
        <textarea
          className="standup-textarea"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value.slice(0, maxLength))}
          onKeyDown={handleKeyDown}
          placeholder={`yesterday i finished the auth module and pushed it to staging, also reviewed two PRs. today im working on the dashboard charts and probably a meeting at 3pm. blocked on the design files for the settings page, waiting on figma link from sarah`}
          disabled={isLoading}
          rows={7}
        />
        <span className="char-count">{rawInput.length}/{maxLength}</span>
      </div>

      <button
        className={`btn-generate ${isLoading ? "loading" : ""}`}
        onClick={handleSubmit}
        disabled={isLoading || rawInput.trim().length < 5}
      >
        {isLoading ? (
          <>
            <span className="spinner" />
            Generating summary...
          </>
        ) : (
          <>
            ⚡ Generate Summary
            <span style={{ opacity: 0.5, fontWeight: 400, fontSize: "11px" }}>⌘↵</span>
          </>
        )}
      </button>

      {error && (
        <div className="error-banner">
          <span>⚠</span>
          <span>{error}</span>
        </div>
      )}

      {result && !isLoading && (
        <FormattedOutput record={result} isNew />
      )}

      <div className="tips-box" style={{ marginTop: "32px" }}>
        <p className="tips-title">💡 Tips for better results</p>
        <ul className="tips-list">
          <li>Mention what you completed, not just what you started</li>
          <li>Include blockers even if they seem minor</li>
          <li>Reference PR numbers or tickets for context</li>
          <li>Don&apos;t worry about grammar — AI fixes it</li>
        </ul>
      </div>
    </div>
  );
}
