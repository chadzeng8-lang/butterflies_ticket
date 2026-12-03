import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { REHEARSAL_TIMELINE } from "@/lib/rehearsal";
import { getStageAlbum } from "@/lib/stage-photos";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "日程",
  description: "学生版《蝶》排演日程",
};

export default function RehearsalPage() {
  return (
    <main className="shell">
      <SiteHeader />

      <section className="hero">
        <p className="eyebrow">TIMELINE</p>
        <h1>日程</h1>
      </section>

      <section className="content-section" id="timeline">
        <div className="section-head">
          <div>
            <h2>排演时间线</h2>
          </div>
        </div>
        <ol className="production-timeline about-timeline">
          {REHEARSAL_TIMELINE.map((item) => {
            const album = item.albumId ? getStageAlbum(item.albumId) : null;
            return (
              <li className="timeline-item" key={`${item.date}-${item.title}`}>
                <time>{item.date}</time>
                <div className="timeline-item-body">
                  <div className="timeline-item-copy">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                  {album ? (
                    <Link className="timeline-photo-btn" href={album.href}>
                      查看剧照
                    </Link>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
