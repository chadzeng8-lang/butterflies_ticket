"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { LyricColumn, LyricRow } from "@/lib/lyrics-format";

type Props = {
  rows: LyricRow[];
};

type EnsembleBlock = {
  kind: "ensemble";
  colCount: number;
  rows: LyricRow[];
};

type SingleBlock = {
  kind: "single";
  row: LyricRow;
};

type Block = EnsembleBlock | SingleBlock;

function groupRows(rows: LyricRow[]): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  while (i < rows.length) {
    const row = rows[i];
    if (row.columns && row.columns.length > 1) {
      const colCount = row.columns.length;
      const chunk: LyricRow[] = [];
      while (
        i < rows.length &&
        rows[i].columns &&
        rows[i].columns!.length === colCount
      ) {
        chunk.push(rows[i]);
        i += 1;
      }
      blocks.push({ kind: "ensemble", colCount, rows: chunk });
      continue;
    }
    blocks.push({ kind: "single", row });
    i += 1;
  }
  return blocks;
}

function EnsembleCol({ col }: { col: LyricColumn }) {
  return (
    <div className="lyrics-ensemble-col">
      <span className="lyrics-speaker">{col.speaker}</span>
      <span className="lyrics-text lyrics-ensemble-text">{col.text}</span>
    </div>
  );
}

function EnsembleBlockView({ block }: { block: EnsembleBlock }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const syncScroll = () => {
      const overflow = el.scrollWidth > el.clientWidth + 1;
      setCanScroll(overflow);
      if (!overflow) el.scrollLeft = 0;
    };

    syncScroll();
    const observer = new ResizeObserver(syncScroll);
    observer.observe(el);
    return () => observer.disconnect();
  }, [block.colCount, block.rows.length]);

  return (
    <div
      className={`lyrics-ensemble-block${canScroll ? " is-scrollable" : ""}`}
      ref={scrollerRef}
      style={{ ["--lyrics-cols" as string]: String(block.colCount) }}
    >
      <div className="lyrics-ensemble-track">
        {block.rows.map((row, i) =>
          row.columns!.map((col, j) => (
            <EnsembleCol key={`${i}-${j}`} col={col} />
          )),
        )}
      </div>
    </div>
  );
}

export function LyricsBody({ rows }: Props) {
  const blocks = useMemo(() => groupRows(rows), [rows]);

  return (
    <article className="panel lyrics-body">
      {blocks.map((block, i) =>
        block.kind === "single" ? (
          <p
            className="lyrics-row"
            key={`s-${i}-${block.row.text.slice(0, 12)}`}
          >
            <span className="lyrics-speaker">{block.row.speaker}</span>
            <span className="lyrics-text">{block.row.text}</span>
          </p>
        ) : (
          <EnsembleBlockView key={`b-${i}`} block={block} />
        ),
      )}
    </article>
  );
}
