"use client";

import { useState } from "react";
import { StandupRecord } from "@/lib/types";

interface FormattedOutputProps {
  record: StandupRecord;
  isNew?: boolean;
}

function renderMarkdown(text: string) {
  // Convert **bold** to <strong> and keep line breaks
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <span key={i}>
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
        {i < lines.length - 1 && "\n"}
      </span>
    );
  });
}

export default function FormattedOutput({ record, isNew = false }: FormattedOutputProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(record.formatted_output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="output-card" style={isNew ? {} : {}}>
      <div className="output-card-header">
        <span className="output-card-title">
          {isNew ? "✓ Generated" : "Standup"}
        </span>
        <button className="copy-btn" onClick={handleCopy}>
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <div className="output-body">
        <div className="formatted-output">
          {renderMarkdown(record.formatted_output)}
        </div>
      </div>
    </div>
  );
}
