"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { HeaderNavigationProgress } from "@/components/NavigationProgress";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { isTicketSaleEnded } from "@/lib/ticket-sale";

export function SiteHeaderClient({ siteName }: { siteName: string }) {
  const { locale, toggleLocale } = useLocale();
  const isAdmin = useIsAdmin();
  const [mounted, setMounted] = useState(false);
  const showTicketsNav = !isTicketSaleEnded();

  useEffect(() => {
    setMounted(true);
  }, []);

  const localeLabel = !mounted || locale === "cn" ? "繁" : "简";
  const localeAria =
    !mounted || locale === "cn" ? "切换到繁体中文" : "切换到简体中文";

  return (
    <header className="topbar" suppressHydrationWarning>
      <div className="topbar-row">
        <div className="topbar-main">
          <Link href="/" className="brand" data-no-translate>
            <Image
              className="brand-logo"
              src="/images/cu-musical-logo.jpg"
              alt="CU Musical"
              width={96}
              height={96}
              sizes="40px"
              quality={60}
              priority
            />
            <span suppressHydrationWarning>{siteName}</span>
          </Link>
          <nav className="nav" aria-label="网站导航">
            <Link href="/">首页</Link>
            <Link href="/about">关于《蝶》</Link>
            <Link className="nav-primary" href="/script">
              剧情
            </Link>
            <Link className="nav-primary" href="/cast">
              卡司
            </Link>
            <Link className="nav-primary" href="/rehearsal">
              日程
            </Link>
            <Link className="nav-primary" href="/shows">
              演出
            </Link>
            <Link href="/personality">人格测试</Link>
            {showTicketsNav ? <Link href="/tickets">票夹</Link> : null}
            <Link href="/account">账号</Link>
            {isAdmin && <Link href="/admin/online-orders">管理</Link>}
          </nav>
        </div>
        <button
          className="locale-toggle"
          type="button"
          onClick={toggleLocale}
          aria-label={localeAria}
          title={localeAria}
          suppressHydrationWarning
        >
          {localeLabel}
        </button>
      </div>
      <HeaderNavigationProgress />
    </header>
  );
}
