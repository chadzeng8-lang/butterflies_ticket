import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { PAST_SHOWS, UPCOMING_SHOW_NOTE } from "@/lib/past-shows";
import { STAGE_ALBUMS } from "@/lib/stage-photos";

export const revalidate = 300;

export const metadata = {
  title: "演出",
  description: "学生版《蝶》往期场次、下一站演出资讯与舞台剧照",
};

export default function ShowsPage() {
  return (
    <main className="shell home-shell booking-page">
      <SiteHeader />

      <section className="section show-section" id="shows">
        <div className="section-head">
          <div>
            <p className="eyebrow">Performances</p>
            <h1 className="booking-page-title">演出资讯</h1>
          </div>
        </div>

        <article className="panel upcoming-show-note">
          <p className="eyebrow">{UPCOMING_SHOW_NOTE.title}</p>
          <h2>{UPCOMING_SHOW_NOTE.date}</h2>
          <p>
            <strong>{UPCOMING_SHOW_NOTE.venue}</strong>
          </p>
          <p>{UPCOMING_SHOW_NOTE.summary}</p>
          <p className="muted" style={{ marginTop: "0.85rem" }}>
            往期订单请到 <Link href="/account">账号</Link> 查询。
          </p>
        </article>

        <div className="payment-accordion past-shows-accordion">
          {PAST_SHOWS.map((show) => (
            <details className="payment-fold" key={show.id}>
              <summary>
                <span className="payment-fold-title">
                  {show.title}
                  <span className="past-show-status"> · {show.status}</span>
                </span>
                <span className="payment-fold-hint">
                  {show.date} · {show.venue}
                </span>
                <span className="payment-fold-toggle">
                  <span className="payment-fold-closed">展开</span>
                  <span className="payment-fold-open">收起</span>
                </span>
              </summary>
              <div className="payment-fold-body past-show-body">
                {show.summary ? <p>{show.summary}</p> : null}
                <ul>
                  {show.details.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="section content-section" id="stage">
        <div className="section-head">
          <div>
            <p className="eyebrow">On Stage</p>
            <h2>舞台剧照</h2>
          </div>
        </div>
        <div className="stage-album-links">
          {STAGE_ALBUMS.map((album) => (
            <Link className="stage-album-link" href={album.href} key={album.id}>
              <div className="stage-album-thumb">
                <Image
                  src={album.thumb}
                  alt={`${album.title}封面`}
                  width={960}
                  height={640}
                  sizes="(max-width: 720px) 92vw, 420px"
                  loading="lazy"
                />
              </div>
              <div className="stage-album-meta">
                <h3>{album.title}</h3>
                <p>
                  {album.date} · {album.venue}
                </p>
                <span className="stage-album-cta">查看剧照 →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
