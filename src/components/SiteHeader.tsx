import { SiteHeaderClient } from "@/components/SiteHeaderClient";
import { SITE_NAME } from "@/lib/site";

/**
 * Static shell — keeps public pages cacheable.
 * Admin 链接由客户端按 Auth cookie 惰性查询；访客零请求。
 */
export function SiteHeader() {
  return <SiteHeaderClient siteName={SITE_NAME} />;
}
