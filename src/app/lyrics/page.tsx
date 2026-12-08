import type { Metadata } from "next";
import Link from "next/link";
import { ScriptSubnav } from "@/components/ScriptSubnav";
import { SiteHeader } from "@/components/SiteHeader";
import { SONG_INDEX } from "@/lib/lyrics-catalog";
import { formatMusicNum } from "@/lib/lyrics-format";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "歌词",
  description: "音乐剧《蝶》曲目列表 · 学生版演出参考",
};

export default function LyricsPage() {
  return (
    <main className="shell">
      <SiteHeader />

      <section className="hero">
        <p className="eyebrow">
          <Link href="/script">剧情</Link> · Score
        </p>
        <h1>歌词</h1>
        <p>作词：关山 · 作曲：三宝。</p>
        <ScriptSubnav />
      </section>

      <section className="lyrics-act" aria-label="曲目列表">
        <ol className="lyrics-list lyrics-list-columns">
          {SONG_INDEX.map((song, index) => (
            <li key={song.slug}>
              <Link href={`/lyrics/${encodeURIComponent(song.slug)}`}>
                <span className="lyrics-num">{formatMusicNum(index)}</span>
                <span className="lyrics-title">{song.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
