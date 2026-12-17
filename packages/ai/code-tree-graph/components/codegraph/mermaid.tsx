/**
 * Main Mermaid graph component that orchestrates rendering, pan/zoom via
 * svg-toolbelt, node tooltips, search highlighting, and file-tree
 * anchor interception.
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { TooltipProvider } from '../ui/tooltip';
import { MERMAID_MAX_TEXT_SIZE, type MermaidTooltipData } from './dependency-graph-shared';
import { checkChartSize, describeMermaidError, type MermaidErrorDetails } from './mermaid-error';
import { colorBoundaryLabels, widenClusterLabels, parseMermaidSvg, type ParsedSvg } from './pan-zoom-controller';
import { type ActiveTooltip, bindNodeTooltips, highlightMatchingNodes, interceptFiletreeAnchorClicks } from './bind-node-interactions';
import { MermaidTooltipOverlay } from './mermaid-tooltip-overlay';
import 'svg-toolbelt/dist/svg-toolbelt.css';

export { Mermaid as MermaidClient };

function Mermaid({
  chart,
  nodeTooltips = {},
  highlightQuery = '',
}: {
  chart: string;
  nodeTooltips?: Record<string, MermaidTooltipData>;
  highlightQuery?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const svgWrapperRef = useRef<SVGGElement>(null);
  const toolbeltRef = useRef<any>(null);
  const [tooltip, setTooltip] = useState<ActiveTooltip | null>(null);
  const [svgData, setSvgData] = useState<ParsedSvg | null>(null);
  const [error, setError] = useState<MermaidErrorDetails | null>(null);

  // Render Mermaid chart to SVG string, then parse
  useEffect(() => {
    let cancelled = false;
    const source = chart.trim();
    const tooLarge = checkChartSize(source);
    if (tooLarge) {
      console.error("[Mermaid] Render skipped:", tooLarge.message);
      setError(tooLarge);
      return () => {
        setError(null);
      };
    }
    import('mermaid').then((m) => {
      if (cancelled) return;
      m.default.initialize({
        startOnLoad: false,
        maxTextSize: MERMAID_MAX_TEXT_SIZE,
        // Throw instead of injecting Mermaid's "Syntax error" SVG into the page;
        // the failure is shown in this component instead.
        suppressErrorRendering: true,
        theme: 'dark',
        // The chart is C4, which lays out boxes from its own font metrics.
        // Inflating label text via theme/CSS makes labels overflow their boxes.
        themeVariables: {
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          primaryTextColor: '#f8fafc',
          lineColor: '#94a3b8',
          clusterBkg: '#0f172a',
          clusterBorder: '#64748b',
        },
        flowchart: { curve: 'basis', rankSpacing: 120, nodeSpacing: 80 },
        securityLevel: 'loose',
      });
      const id = `mermaid-${Math.random().toString(36).slice(2, 9)}`;
      console.log("[Mermaid] Rendering chart, length:", source.length);
      m.default.render(id, source).then(({ svg }) => {
        if (cancelled) return;
        console.log("[Mermaid] SVG rendered, length:", svg.length);
        const temp = document.createElement('div');
        temp.innerHTML = svg;
        widenClusterLabels(temp);
        colorBoundaryLabels(temp);
        const finalSvg = temp.innerHTML;
        const parsed = parseMermaidSvg(finalSvg);
        console.log("[Mermaid] Parsed SVG:", { width: parsed.width, height: parsed.height, innerHtmlLength: parsed.innerHtml.length });
        setSvgData(parsed);
      }).catch((err) => {
        console.error("[Mermaid] Render FAILED:", err);
        if (!cancelled) setError(describeMermaidError(err, source));
      });
    }).catch((err) => {
      console.error("[Mermaid] Failed to import mermaid:", err);
      if (!cancelled) setError({ message: `Could not load Mermaid: ${describeMermaidError(err, '').message}` });
    });
    return () => {
      cancelled = true;
      setTooltip(null);
      setSvgData(null);
      setError(null);
    };
  }, [chart]);

  // Initialize svg-toolbelt once SVG is in the DOM (pan, zoom, controls)
  useEffect(() => {
    if (!svgData || !svgContainerRef.current) return;

    import('svg-toolbelt').then(({ SvgZoom }) => {
      const container = svgContainerRef.current;
      if (!container) return;
      const tb = new SvgZoom(container, {
        minScale: 0.2,
        maxScale: 6,
        zoomStep: 0.15,
        showControls: true,
        controlsPosition: 'top-right',
        enableTouch: true,
        enableKeyboard: true,
        showZoomLevelIndicator: true,
      });
      tb.init();
      toolbeltRef.current = tb;
    }).catch((err) => {
      console.error("[Mermaid] svg-toolbelt init failed:", err);
    });

    return () => {
      toolbeltRef.current?.destroy();
      toolbeltRef.current = null;
    };
  }, [svgData]);

  // After the SVG inner content is rendered in the DOM, bind tooltips/highlights
  const bindInteractions = useCallback(
    (g: SVGGElement | null) => {
      svgWrapperRef.current = g;
      if (!g) return;
      bindNodeTooltips(g, nodeTooltips, setTooltip);
      highlightMatchingNodes(g, highlightQuery);
      interceptFiletreeAnchorClicks(g);

      // Add manual click listeners for cluster collapse
      g.querySelectorAll('.cluster').forEach((cluster) => {
        const match = cluster.id.match(/-(pkg_[^-]+)-/);
        if (match && match[1]) {
          const nodeId = match[1];
          const label = cluster.querySelector('.cluster-label');
          if (label) {
            label.setAttribute('style', 'cursor: pointer');
            label.addEventListener('click', (e) => {
              e.stopPropagation();
              if ((window as any).toggleCollapse) {
                (window as any).toggleCollapse(nodeId);
              }
            });
          }
        }
      });
    },
    [nodeTooltips, highlightQuery],
  );

  return (
    <TooltipProvider delayDuration={0}>
      <div
        ref={containerRef}
        className="relative my-6 mx-auto max-w-[3000px] rounded-2xl border border-slate-800 bg-slate-950/70 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.35)] [&_.cluster-label]:overflow-visible [&_.cluster-label]:font-black [&_.cluster-label]:leading-[1.15] [&_.cluster-label]:!fill-sky-300 [&_.cluster-label_span]:px-4 [&_.cluster-label_span]:py-1 [&_.cluster-label_span]:leading-[1.15] [&_.cluster-label_span]:text-sky-300 [&_.node]:cursor-pointer [&_.cluster_rect]:!stroke-sky-500/50 [&_.cluster_rect]:!stroke-[3px]"
      >
        {svgData ? (
          <div
            ref={svgContainerRef}
            className="min-h-[600px]"
            style={{ overflow: 'hidden' }}
          >
            <svg
              width="100%"
              height="600"
              viewBox={`0 0 ${svgData.width} ${svgData.height}`}
              style={{ background: 'transparent' }}
            >
              <g
                ref={bindInteractions}
                dangerouslySetInnerHTML={{ __html: svgData.innerHtml }}
              />
            </svg>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex min-h-[200px] flex-col gap-3 rounded-xl border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-100"
          >
            <div className="font-semibold text-red-200">Could not render the dependency graph</div>
            <div className="break-words">{error.message}</div>
            {error.excerpt ? (
              <pre className="overflow-x-auto rounded-lg bg-slate-950/80 p-3 text-xs leading-5 text-slate-300">
                {error.excerpt}
              </pre>
            ) : null}
          </div>
        ) : (
          <div className="flex items-center justify-center min-h-[600px] text-slate-500">
            Loading graph…
          </div>
        )}
        <MermaidTooltipOverlay tooltip={tooltip} />
      </div>
    </TooltipProvider>
  );
}
