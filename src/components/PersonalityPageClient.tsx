"use client";

import nextDynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { PersonalityResultView } from "@/components/PersonalityResultView";
import {
  getPersonalityCharacter,
  isPersonalityResultKey,
  type PersonalityCharacter,
} from "@/lib/personality";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const PersonalityQuiz = nextDynamic(
  () => import("@/components/PersonalityQuiz").then((mod) => mod.PersonalityQuiz),
  {
    loading: () => <div className="panel muted">人格测试加载中…</div>,
    ssr: false,
  },
);

type SavedResult = {
  character: PersonalityCharacter;
  testedAt: string;
};

function hasSupabaseAuthCookie() {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((part) => {
    const name = part.trim().split("=")[0] || "";
    return name.startsWith("sb-") && name.includes("auth-token");
  });
}

export function PersonalityPageClient() {
  const [ready, setReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [savedResult, setSavedResult] = useState<SavedResult | null>(null);
  const [migrationRequired, setMigrationRequired] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!hasSupabaseAuthCookie()) {
        if (!cancelled) {
          setIsAuthenticated(false);
          setSavedResult(null);
          setReady(true);
        }
        return;
      }

      try {
        const supabase = createSupabaseBrowserClient();
        const { data: authData } = await supabase.auth.getUser();
        const user = authData.user;
        if (!user) {
          if (!cancelled) {
            setIsAuthenticated(false);
            setSavedResult(null);
            setReady(true);
          }
          return;
        }

        const { data, error } = await supabase
          .from("personality_results")
          .select("result_key, tested_at")
          .eq("user_id", user.id)
          .maybeSingle();

        if (cancelled) return;

        if (error) {
          if (error.code === "42P01" || error.code === "PGRST205") {
            setMigrationRequired(true);
          }
          setIsAuthenticated(true);
          setReady(true);
          return;
        }

        setIsAuthenticated(true);
        if (data && isPersonalityResultKey(data.result_key)) {
          const character = getPersonalityCharacter(data.result_key);
          if (character) {
            setSavedResult({
              character,
              testedAt: data.tested_at,
            });
          }
        }
        setReady(true);
      } catch {
        if (!cancelled) {
          setIsAuthenticated(false);
          setReady(true);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {savedResult ? (
        <PersonalityResultView
          character={savedResult.character}
          testedAt={savedResult.testedAt}
        />
      ) : null}
      {migrationRequired ? (
        <div className="notice">
          人格测试结果暂不可读取，请联系工作人员完成系统设置。
        </div>
      ) : null}
      {ready ? (
        <PersonalityQuiz
          isAuthenticated={isAuthenticated}
          onSaved={(result) => {
            if (!isPersonalityResultKey(result.resultKey)) return;
            const character = getPersonalityCharacter(result.resultKey);
            if (!character) return;
            setSavedResult({
              character,
              testedAt: result.testedAt,
            });
          }}
        />
      ) : (
        <div className="panel muted">人格测试加载中…</div>
      )}
    </>
  );
}
