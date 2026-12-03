"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function hasSupabaseAuthCookie() {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((part) => {
    const name = part.trim().split("=")[0] || "";
    return name.startsWith("sb-") && name.includes("auth-token");
  });
}

/** 访客无 Auth cookie 时不创建 Supabase 客户端、不发请求。 */
export function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!hasSupabaseAuthCookie()) {
      setIsAdmin(false);
      return;
    }

    let cancelled = false;
    let supabase: ReturnType<typeof createSupabaseBrowserClient>;
    try {
      supabase = createSupabaseBrowserClient();
    } catch {
      setIsAdmin(false);
      return;
    }

    const refresh = async () => {
      if (!hasSupabaseAuthCookie()) {
        if (!cancelled) setIsAdmin(false);
        return;
      }
      const { data: authData } = await supabase.auth.getUser();
      const user = authData.user;
      if (!user) {
        if (!cancelled) setIsAdmin(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (!cancelled) setIsAdmin(profile?.role === "admin");
    };

    void refresh();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refresh();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return isAdmin;
}
