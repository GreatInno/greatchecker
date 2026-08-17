import type { AnalysisResult, ScanRecord } from "./analysis-types";

const KEY = "great-checker-history";

export function loadHistory(): ScanRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ScanRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveScan(result: AnalysisResult, text: string, title: string): ScanRecord {
  const record: ScanRecord = {
    ...result,
    id: crypto.randomUUID(),
    title,
    createdAt: new Date().toISOString(),
    text,
  };
  const next = [record, ...loadHistory()].slice(0, 25);
  window.localStorage.setItem(KEY, JSON.stringify(next));
  return record;
}

export function deleteScan(id: string): ScanRecord[] {
  const next = loadHistory().filter((r) => r.id !== id);
  window.localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}