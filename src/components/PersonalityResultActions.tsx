import Link from "next/link";
import { getCharacterBioHref } from "@/lib/personality-links";

type Props = {
  role: string;
};

export function PersonalityResultActions({ role }: Props) {
  const bioHref = getCharacterBioHref(role);

  return (
    <div className="personality-result-actions">
      <Link className="btn secondary" href={bioHref}>
        回看人物小传
      </Link>
      <Link className="btn secondary" href="/personality">
        再测一次
      </Link>
    </div>
  );
}
