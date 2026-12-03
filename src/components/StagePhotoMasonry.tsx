"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Photo = {
  src: string;
  fullSrc: string;
  alt: string;
};

const INITIAL = 12;
const BATCH = 12;

export function StagePhotoMasonry({ photos }: { photos: Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Photo | null>(null);
  const [visibleCount, setVisibleCount] = useState(() =>
    Math.min(INITIAL, photos.length),
  );

  useEffect(() => {
    setVisibleCount(Math.min(INITIAL, photos.length));
  }, [photos]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [active]);

  useEffect(() => {
    if (visibleCount >= photos.length) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setVisibleCount((current) => Math.min(current + BATCH, photos.length));
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [photos.length, visibleCount]);

  const visible = photos.slice(0, visibleCount);
  const hasMore = visibleCount < photos.length;

  return (
    <>
      <div className="stage-photo-masonry">
        {visible.map((photo) => (
          <button
            key={photo.src}
            type="button"
            className="stage-photo-thumb"
            onClick={() => setActive(photo)}
            aria-label={`查看高清：${photo.alt}`}
          >
            <Image
              src={photo.src}
              alt=""
              width={480}
              height={640}
              sizes="(max-width: 720px) 46vw, 220px"
              quality={52}
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {hasMore ? (
        <div className="stage-photo-more" ref={sentinelRef}>
          <button
            type="button"
            className="btn secondary"
            onClick={() =>
              setVisibleCount((current) => Math.min(current + BATCH, photos.length))
            }
          >
            加载更多剧照
          </button>
        </div>
      ) : null}

      <dialog
        ref={dialogRef}
        className="stage-photo-dialog"
        aria-label="舞台剧照"
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setActive(null);
          }
        }}
      >
        <form method="dialog" className="stage-photo-dialog-bar">
          <button type="submit" className="btn secondary">
            关闭
          </button>
        </form>
        {active ? (
          // eslint-disable-next-line @next/next/no-img-element -- 高清仅在点开后加载
          <img src={active.fullSrc} alt="" />
        ) : null}
      </dialog>
    </>
  );
}
