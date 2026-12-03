"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
type Locale = "cn" | "hk";
type Converter = (text: string) => string;

const STORAGE_KEY = "ticketing-locale";
const LocaleContext = createContext<{ locale: Locale; toggleLocale: () => void } | null>(
  null,
);
const CONVERTIBLE_ATTRIBUTES = ["alt", "aria-label", "placeholder", "title"];

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("cn");
  const localeRef = useRef(locale);
  const converters = useRef<Record<Locale, Converter> | null>(null);

  const ensureTraditionalFonts = useCallback(() => {
    const id = "fonts-traditional";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "/fonts-traditional.css";
    document.head.appendChild(link);
  }, []);

  const changeLocale = useCallback(
    (next: Locale) => {
      localeRef.current = next;
      setLocale(next);
      localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.dataset.locale = next;
      document.documentElement.lang = next === "cn" ? "zh-CN" : "zh-HK";
      if (next === "hk") ensureTraditionalFonts();
    },
    [ensureTraditionalFonts],
  );

  const toggleLocale = useCallback(() => {
    changeLocale(localeRef.current === "cn" ? "hk" : "cn");
  }, [changeLocale]);

  useEffect(() => {
    const savedLocale = localStorage.getItem(STORAGE_KEY);
    if (savedLocale === "cn" || savedLocale === "hk") changeLocale(savedLocale);
  }, [changeLocale]);

  useEffect(() => {
    let cancelled = false;
    const originalText = new WeakMap<Text, string>();
    const renderedText = new WeakMap<Text, string>();
    const originalAttributes = new WeakMap<
      Element,
      Map<string, { source: string; rendered: string }>
    >();
    let observer: MutationObserver | null = null;

    function shouldConvert(node: Node) {
      const parent = node.parentElement;
      return !parent?.closest(
        "script, style, noscript, textarea, code, pre, [data-no-translate]",
      );
    }

    function convertText(node: Text) {
      if (!shouldConvert(node) || !converters.current) return;
      let source = originalText.get(node);
      if (source === undefined || node.nodeValue !== renderedText.get(node)) {
        source = node.nodeValue ?? "";
        originalText.set(node, source);
      }
      const rendered = converters.current[localeRef.current](source);
      renderedText.set(node, rendered);
      if (node.nodeValue !== rendered) node.nodeValue = rendered;
    }

    function convertAttributes(element: Element) {
      if (!converters.current) return;
      let attributes = originalAttributes.get(element);
      if (!attributes) {
        attributes = new Map();
        originalAttributes.set(element, attributes);
      }
      for (const name of CONVERTIBLE_ATTRIBUTES) {
        const value = element.getAttribute(name);
        if (value === null) continue;
        const previous = attributes.get(name);
        const source = previous && value === previous.rendered ? previous.source : value;
        const rendered = converters.current[localeRef.current](source);
        attributes.set(name, { source, rendered });
        if (value !== rendered) element.setAttribute(name, rendered);
      }
    }

    function convertSubtree(root: Node) {
      if (!converters.current) return;
      if (root.nodeType === Node.TEXT_NODE) {
        convertText(root as Text);
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const element = root as Element;
      convertAttributes(element);
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let text: Node | null;
      while ((text = walker.nextNode())) convertText(text as Text);
      element.querySelectorAll("*").forEach(convertAttributes);
    }

    function convertPage() {
      if (!document.body || !converters.current) return;
      convertSubtree(document.body);
    }

    function stopObserving() {
      observer?.disconnect();
      observer = null;
    }

    function startObserving() {
      if (observer) return;
      // 不监听 attributes：避免与 React hydration / aria 更新抢写造成 mismatch
      observer = new MutationObserver((records) => {
        if (localeRef.current !== "hk" || !converters.current) return;
        for (const record of records) {
          if (record.type === "characterData" && record.target instanceof Text) {
            convertText(record.target);
          } else if (record.type === "childList") {
            record.addedNodes.forEach(convertSubtree);
          }
        }
      });
      observer.observe(document.body, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    }

    async function ensureConverters() {
      if (converters.current) return;
      const { Converter } = await import("opencc-js");
      if (cancelled) return;
      const toCn = Converter({ from: "hk", to: "cn" });
      const toHk = Converter({ from: "cn", to: "hk" });
      const preserveNames = (text: string) => text.replaceAll("毛升", "毛昇");
      converters.current = {
        cn: (text) => preserveNames(toCn(text)),
        hk: (text) => preserveNames(toHk(text)),
      };
    }

    async function applyLocale() {
      document.documentElement.dataset.locale = locale;
      document.documentElement.lang = locale === "cn" ? "zh-CN" : "zh-HK";

      // 默认简体源文：从未切过繁体则不加载 OpenCC / 不注入繁体字体
      if (locale === "cn" && !converters.current) {
        stopObserving();
        return;
      }

      if (locale === "hk") ensureTraditionalFonts();

      await ensureConverters();
      if (cancelled) return;

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      if (cancelled) return;

      convertPage();

      if (locale === "hk") startObserving();
      else stopObserving();
    }

    void applyLocale();

    return () => {
      cancelled = true;
      stopObserving();
    };
  }, [ensureTraditionalFonts, locale]);

  return (
    <LocaleContext.Provider value={{ locale, toggleLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside LocaleProvider");
  return context;
}
