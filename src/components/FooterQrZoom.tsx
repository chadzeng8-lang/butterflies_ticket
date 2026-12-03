"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function FooterQrZoom({
  src,
  alt,
  title,
  linkHref,
  linkLabel,
  width = 480,
  height = 480,
}: {
  src: string;
  alt: string;
  title: string;
  linkHref?: string;
  linkLabel?: string;
  width?: number;
  height?: number;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="site-footer-qr-frame site-footer-qr-zoom"
        onClick={() => setOpen(true)}
        aria-label={`放大查看${title}二维码`}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="108px"
          quality={55}
          loading="lazy"
        />
      </button>
      <dialog
        ref={dialogRef}
        className="site-footer-qr-dialog"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setOpen(false);
          }
        }}
      >
        <form method="dialog" className="site-footer-qr-dialog-bar">
          <span>{title}</span>
          <button type="submit" className="btn secondary">
            关闭
          </button>
        </form>
        {open ? (
          // eslint-disable-next-line @next/next/no-img-element -- 原图仅在放大时加载，便于扫码
          <img src={src} alt={alt} />
        ) : null}
        {linkHref && linkLabel ? (
          <p className="site-footer-qr-dialog-link">
            <a
              className="site-footer-qr-link"
              href={linkHref}
              target="_blank"
              rel="noreferrer"
            >
              {linkLabel}
            </a>
          </p>
        ) : null}
      </dialog>
    </>
  );
}
