"use client";

import { useState } from "react";

interface CodeBlockProps {
  filename: string;
  code: string;
}

export function CodeBlock({ filename, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="border border-zinc-200 bg-zinc-50">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-200 bg-white">
        <span className="text-xs font-mono text-zinc-600">{filename}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs font-mono px-2.5 py-1 border border-zinc-300 text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono text-zinc-900">
        <code>{code}</code>
      </pre>
    </div>
  );
}
