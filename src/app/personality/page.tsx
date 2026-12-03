import { PersonalityPageClient } from "@/components/PersonalityPageClient";
import { SiteHeader } from "@/components/SiteHeader";

export const revalidate = 300;

export const metadata = {
  title: "人格测试",
  description: "测测你是音乐剧《蝶》里的哪个人 · 24 题",
};

export default function PersonalityPage() {
  return (
    <main className="shell shell-narrow">
      <SiteHeader />
      <section className="hero personality-hero">
        <p className="eyebrow">A CHARACTER TEST · 24 QUESTIONS</p>
        <h1>测测你是《蝶》里的哪个人</h1>
      </section>
      <PersonalityPageClient />
    </main>
  );
}
