'use client';

import React, { useEffect, useId, useState } from 'react';
import { Check, Code2, Copy, GitBranch } from 'lucide-react';

const MERMAID_CDN_URL =
  'https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs';

interface MermaidAPI {
  initialize: (config: Record<string, unknown>) => void;
  render: (id: string, text: string) => Promise<{ svg: string }>;
}

let mermaidLoader: Promise<MermaidAPI> | null = null;

function loadMermaid(): Promise<MermaidAPI> {
  if (!mermaidLoader) {
    mermaidLoader = (
      import(/* webpackIgnore: true */ MERMAID_CDN_URL) as Promise<{
        default: MermaidAPI;
      }>
    )
      .then((mod) => mod.default)
      .catch((err) => {
        mermaidLoader = null;
        throw err;
      });
  }
  return mermaidLoader;
}

interface MermaidDiagramProps {
  chart: string;
  filename: string;
  isCopied: boolean;
  onCopy: () => void;
}

export function MermaidDiagram({
  chart,
  filename,
  isCopied,
  onCopy,
}: MermaidDiagramProps) {
  const rawId = useId();
  const safeId = `mermaid-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDark = () =>
      document.documentElement.classList.contains('dark');
    setIsDark(checkDark());

    const observer = new MutationObserver(() => {
      setIsDark(checkDark());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        const mermaid = await loadMermaid();
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: 'base',
          fontFamily: 'var(--font-sans), ui-sans-serif, system-ui, sans-serif',
          flowchart: {
            curve: 'basis',
            padding: 16,
            nodeSpacing: 36,
            rankSpacing: 44,
            htmlLabels: true,
          },
          themeVariables: isDark
            ? {
                background: '#111318',
                primaryColor: '#1B1E26',
                primaryTextColor: '#F4F5F7',
                primaryBorderColor: '#3A3F4B',
                lineColor: '#717786',
                secondaryColor: '#161920',
                tertiaryColor: '#1B1E26',
                edgeLabelBackground: '#111318',
                fontSize: '13px',
              }
            : {
                background: '#FFFFFF',
                primaryColor: '#F4F5F7',
                primaryTextColor: '#111318',
                primaryBorderColor: '#D0D4DC',
                lineColor: '#646973',
                secondaryColor: '#FFFFFF',
                tertiaryColor: '#F8F9FB',
                edgeLabelBackground: '#FFFFFF',
                fontSize: '13px',
              },
        });

        const uniqueRenderId = `${safeId}-${isDark ? 'dark' : 'light'}-${Date.now()}`;
        const { svg: renderedSvg } = await mermaid.render(uniqueRenderId, chart.trim());
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to render diagram');
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, isDark, safeId]);

  return (
    <div className="overflow-hidden rounded-[20px] border border-[#ECEEF2] bg-white dark:border-zinc-800 dark:bg-[#111318]">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEEF2] bg-[#F8F9FB] px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#525660] dark:text-zinc-400">
          <GitBranch className="h-3.5 w-3.5" />
          <span>{filename}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E5EB] bg-white px-2.5 py-1 font-mono text-[11px] text-[#525660] transition-colors hover:border-[#111318] hover:text-[#111318] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-white dark:hover:text-white"
          >
            <Code2 className="h-3 w-3" />
            <span>{showCode ? 'View Diagram' : 'Source'}</span>
          </button>

          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E5EB] bg-white px-2.5 py-1 font-mono text-[11px] text-[#525660] transition-colors hover:border-[#111318] hover:text-[#111318] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-white dark:hover:text-white"
          >
            {isCopied ? (
              <>
                <Check className="h-3 w-3 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      {showCode || error ? (
        <pre className="overflow-x-auto bg-[#111318] p-5 font-mono text-xs leading-relaxed text-zinc-200">
          <code>{chart}</code>
        </pre>
      ) : svg ? (
        <div
          className="mermaid-diagram-canvas overflow-x-auto p-5 sm:p-8 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex min-h-[260px] items-center justify-center p-8 text-xs text-[#8B919E]">
          Rendering workflow diagram...
        </div>
      )}
    </div>
  );
}
