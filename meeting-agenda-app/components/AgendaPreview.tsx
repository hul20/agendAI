"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface AgendaPreviewProps {
  markdown: string;
}

export default function AgendaPreview({ markdown }: AgendaPreviewProps) {
  if (!markdown) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--text-muted)] text-sm py-12">
        <div className="text-center space-y-2">
          <svg
            className="w-12 h-12 mx-auto opacity-30"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p>No agenda to preview yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="agenda-preview">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}
