"use client";
import { useStore } from "@/lib/store";
export function GlossGeniusNote() {
  const { state } = useStore();
  if (!state.settings.glossGeniusUrl) return null;
  return <p className="mb-6 text-center text-sm text-luxe/60">Prefer my previous booking page? <a href={state.settings.glossGeniusUrl} target="_blank" rel="noreferrer" className="font-semibold text-hot underline">Book on GlossGenius</a></p>;
}
