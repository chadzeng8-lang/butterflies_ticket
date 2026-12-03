"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** 群码过期替换图片后改此版本，避免浏览器缓存仍显示旧码 */
const WECHAT_GROUP_QR_PATH = "/images/wechat-audience-group.jpg";
const WECHAT_GROUP_QR_FULL = `${WECHAT_GROUP_QR_PATH}?v=20261119`;

export function OrderWechatGroup() {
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
    <article className="panel">
      <h2>加入微信观演群</h2>
      <p className="muted" style={{ marginBottom: "0.9rem" }}>
        下单后请用微信扫码加入「🦋 港中深观剧群」，获取演出通知与现场安排。
      </p>
      <figure className="order-wechat-group">
        <button
          type="button"
          className="order-wechat-group-zoom"
          onClick={() => setOpen(true)}
          aria-label="放大查看微信观演群二维码"
        >
          <Image
            src={WECHAT_GROUP_QR_PATH}
            alt="微信群「港中深观剧群」邀请二维码"
            width={720}
            height={1280}
            className="order-wechat-group-image"
            sizes="(max-width: 720px) 90vw, 320px"
            quality={55}
            loading="lazy"
          />
        </button>
      </figure>
      <dialog
        ref={dialogRef}
        className="site-footer-qr-dialog order-wechat-group-dialog"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setOpen(false);
          }
        }}
      >
        <form method="dialog" className="site-footer-qr-dialog-bar">
          <span>港中深观剧群</span>
          <button type="submit" className="btn secondary">
            关闭
          </button>
        </form>
        {open ? (
          // eslint-disable-next-line @next/next/no-img-element -- 原图仅在放大时加载，便于扫码
          <img
            src={WECHAT_GROUP_QR_FULL}
            alt="微信群「港中深观剧群」邀请二维码"
          />
        ) : null}
      </dialog>
    </article>
  );
}
