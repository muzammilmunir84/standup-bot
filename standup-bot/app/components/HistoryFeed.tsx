"use client";

import { useState } from "react";
import { StandupRecord } from "@/lib/types";
import { format, isToday, isYesterday } from "date-fns";

function renderMarkdown(text: string) {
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

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isToday(date)) return `Today · ${format(date, "h:mm a")}`;
  if (isYesterday(date)) return `Yesterday · ${format(date, "h:mm a")}`;
  return format(date, "MMM d · h:mm a");
}

function getPreview(raw: string): string {
  return raw.length > 60 ? raw.slice(0, 60) + "…" : raw;
}

interface HistoryCardProps {
  record: StandupRecord;
}

function HistoryCard({ record }: HistoryCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`history-card ${expanded ? "expanded" : ""}`}
      onClick={() => setExpanded((v) => !v)}
    >
      <div className="history-card-top">
        <div className="history-meta">
          <span className="history-date">{formatDate(record.created_at)}</span>
          <span className="history-preview">{getPreview(record.raw_input)}</span>
        </div>
        <span className="history-chevron">▼</span>
      </div>

      {expanded && (
        <div
          className="history-card-body"
          onClick={(e) => e.stopPropagation()}
        >
          {renderMarkdown(record.formatted_output)}
        </div>
      )}
    </div>
  );
}

interface HistoryFeedProps {
  records: StandupRecord[];
}

export default function HistoryFeed({ records }: HistoryFeedProps) {
  return (
    <div>
      <div className="history-header">
        <p className="panel-label" style={{ margin: 0 }}>// history</p>
        <span className="history-count">{records.length} entries</span>
      </div>

      {records.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p className="empty-state-text">
            No standups yet.<br />Generate your first one to see it here.
          </p>
        </div>
      ) : (
        <div className="history-list">
          {records.map((record) => (
            <HistoryCard key={record.id} record={record} />
          ))}
        </div>
      )}
    </div>
  );
}
