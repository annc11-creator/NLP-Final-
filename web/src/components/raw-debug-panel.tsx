"use client";

import { useMemo, useState } from "react";

interface RawDebugPanelProps {
  analyzeRaw: unknown;
  detailRaw: unknown;
}

function sanitizeDebugPayload(value: unknown, depth = 0): unknown {
  if (depth > 6) {
    return "[max-depth]";
  }

  if (typeof value === "string") {
    if (value.length > 320) {
      return `${value.slice(0, 320)}... [truncated ${value.length - 320} chars]`;
    }

    return value;
  }

  if (Array.isArray(value)) {
    const limit = 30;
    const sliced = value.slice(0, limit).map((item) => sanitizeDebugPayload(item, depth + 1));

    if (value.length > limit) {
      sliced.push(`[truncated ${value.length - limit} items]`);
    }

    return sliced;
  }

  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const output: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(source)) {
      if (key === "text") {
        const text = String(item ?? "");
        output.text = `[text omitted, length ${text.length}]`;
        continue;
      }

      if (key === "chunks" && Array.isArray(item)) {
        output.chunks = `[chunks omitted, count ${item.length}]`;
        continue;
      }

      output[key] = sanitizeDebugPayload(item, depth + 1);
    }

    return output;
  }

  return value;
}

export function RawDebugPanel({ analyzeRaw, detailRaw }: RawDebugPanelProps) {
  const [openAnalyze, setOpenAnalyze] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);

  const analyzeText = useMemo(() => {
    if (!openAnalyze) {
      return "Expand to inspect analyze response.";
    }

    return JSON.stringify(sanitizeDebugPayload(analyzeRaw), null, 2);
  }, [analyzeRaw, openAnalyze]);

  const detailText = useMemo(() => {
    if (!openDetail) {
      return "Expand to inspect deep analysis response.";
    }

    return JSON.stringify(sanitizeDebugPayload(detailRaw), null, 2);
  }, [detailRaw, openDetail]);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Debug payloads</h2>
      <p className="mt-2 text-xs text-slate-600">
        Use this panel to inspect exact API returns during integration.
      </p>

      <details className="mt-4" onToggle={(event) => setOpenAnalyze((event.target as HTMLDetailsElement).open)}>
        <summary className="cursor-pointer text-sm font-medium text-slate-800">Analyze response JSON</summary>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
          {analyzeText}
        </pre>
      </details>

      <details className="mt-4" onToggle={(event) => setOpenDetail((event.target as HTMLDetailsElement).open)}>
        <summary className="cursor-pointer text-sm font-medium text-slate-800">Deep analysis response JSON</summary>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
          {detailText}
        </pre>
      </details>
    </article>
  );
}
