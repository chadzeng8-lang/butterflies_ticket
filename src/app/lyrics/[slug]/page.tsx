import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LyricsBody } from "@/components/LyricsBody";
import { ScriptSubnav } from "@/components/ScriptSubnav";
import { SiteHeader } from "@/components/SiteHeader";
import {
  SONG_INDEX,
  getAdjacentSongs,
  getSongIndex,
  loadSong,
} from "@/lib/lyrics-catalog";
import { formatLyricLines, formatMusicNum } from "@/lib/lyrics-format";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateStaticParams() {
  return SONG_INDEX.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const song = getSongIndex(slug);
  if (!song) return { title: "歌词" };
  return {
    title: `${song.title} · 歌词`,
    description: `音乐剧《蝶》· ${song.act} · ${song.title}`,
  };
}

export default async function SongPage({ params }: Props) {
  const { slug } = await params;
  const song = await loadSong(slug);
  if (!song) notFound();

  const { prev, next } = getAdjacentSongs(song.slug);
  const rows = formatLyricLines(song.lines);
  const musicIndex = SONG_INDEX.findIndex((s) => s.slug === song.slug);

  return (
    <main className="shell shell-narrow">
      <SiteHeader />

      <section className="hero">
        <p className="eyebrow">
          <Link href="/lyrics">歌词</Link>
          {musicIndex >= 0 ? ` · ${formatMusicNum(musicIndex)}` : null}
        </p>
        <h1>{song.title}</h1>
        <ScriptSubnav />
      </section>

      <LyricsBody rows={rows} />

      <nav className="article-nav" aria-label="相邻曲目">
        {prev ? (
          <Link href={`/lyrics/${encodeURIComponent(prev.slug)}`}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        <Link href="/lyrics">全部曲目</Link>
        {next ? (
          <Link href={`/lyrics/${encodeURIComponent(next.slug)}`}>
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
