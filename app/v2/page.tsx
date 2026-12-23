"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BONE_DEFINITIONS,
  RUS_BONE_KEYS,
  calcScores,
  calcAges,
  type Sex,
  type StageSelections,
} from "@/lib/data/boneAge";
import BoneCard from "./components/BoneCard";
import ResultsPanel from "./components/ResultsPanel";
import SexSelector from "./components/SexSelector";
import ThemeToggle from "./components/ThemeToggle";


const RUS_BONES = BONE_DEFINITIONS.filter((b) =>
  (RUS_BONE_KEYS as readonly string[]).includes(b.key)
);

export default function Page() {
  const [sex, setSex] = useState<Sex>("boy");
  const [selections, setSelections] = useState<StageSelections>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeBoneIndices, setActiveBoneIndices] = useState<Set<number>>(new Set());

  const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const programmaticallyScrolled = useRef<Set<number>>(new Set());

  useEffect(() => {
    const visible = new Set<number>();
    const observers: IntersectionObserver[] = [];
    cardRefs.current.forEach((ref, i) => {
      if (!ref) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) visible.add(i);
          else visible.delete(i);
          setActiveBoneIndices(new Set(visible));
        },
        { threshold: 0 }
      );
      obs.observe(ref);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  function handleBoneScroll(index: number) {
    if (programmaticallyScrolled.current.has(index)) {
      programmaticallyScrolled.current.delete(index);
      return;
    }
    const source = scrollRefs.current[index];
    if (!source) return;
    const maxScroll = source.scrollWidth - source.clientWidth;
    if (maxScroll <= 0) return;
    const pct = source.scrollLeft / maxScroll;
    scrollRefs.current.forEach((ref, i) => {
      if (i === index || !ref) return;
      programmaticallyScrolled.current.add(i);
      ref.scrollLeft = pct * (ref.scrollWidth - ref.clientWidth);
    });
  }

  const scores = useMemo(() => calcScores(sex, selections), [sex, selections]);
  const ages = useMemo(() => calcAges(sex, scores), [sex, scores]);

  function handleSelect(boneKey: string, stageIndex: number) {
    setSelections((prev) => {
      if (prev[boneKey] === stageIndex) {
        const next = { ...prev };
        delete next[boneKey];
        return next;
      }
      return { ...prev, [boneKey]: stageIndex };
    });
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* 画面全体はスクロールさせず、中央だけをスクロールする（iPhone のアプリ内ブラウザで position: fixed がずれるため） */}
      <header className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-screen-xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-1 sm:gap-4">
          <div className="flex items-center gap-1 sm:gap-4 shrink-0">
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.svg" alt="" width={20} height={20} className="hidden sm:block shrink-0" />
              <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                小児骨年齢
                <span className="ml-1 text-sm font-normal text-slate-400 dark:text-slate-500 hidden sm:inline">
                  TW2-RUS 法
                </span>
              </h1>
              <a
                href="/v1"
                className="sm:px-1.5 py-0.5 rounded text-xs font-medium text-slate-400 dark:text-slate-500 hover:text-accent transition-colors"
              >
                v2 → v1
              </a>
            </div>
            <SexSelector value={sex} onChange={setSex} />
          </div>
          <div className="flex items-center sm:gap-2 shrink-0">
            <div className="w-14 sm:w-28 flex justify-end">
              {Object.keys(selections).length > 0 && (
                confirmReset ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setSelections({}); setConfirmReset(false); }}
                      className="px-1.5 py-1.5 rounded-md text-sm font-semibold text-accent hover:bg-accent-soft transition-colors"
                    >
                      <span className="sm:hidden">✓</span>
                      <span className="hidden sm:inline">リセット</span>
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-1.5 py-1.5 rounded-md text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span className="sm:hidden">✕</span>
                      <span className="hidden sm:inline">戻る</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="px-2 sm:px-3 py-1.5 rounded-md text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  >
                    <span className="sm:hidden">↺</span>
                    <span className="hidden sm:inline">リセット</span>
                  </button>
                )
              )}
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Scrollable content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-screen-xl mx-auto px-4 pb-6">
        <div className="space-y-3 pt-6">
          {RUS_BONES.map((bone, i) => (
            <div key={bone.key} ref={(el) => { cardRefs.current[i] = el; }}>
              <BoneCard
                bone={bone}
                selectedStage={selections[bone.key]}
                onSelect={(idx) => handleSelect(bone.key, idx)}
                scrollRef={(el) => { scrollRefs.current[i] = el; }}
                onScroll={() => handleBoneScroll(i)}
              />
            </div>
          ))}
        </div>
      </div>
      </div>

      {/* Bottom bar */}
      <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <ResultsPanel scores={scores} ages={ages} selections={selections} activeBoneIndices={activeBoneIndices} sex={sex} />
        <div className="max-w-screen-xl mx-auto px-4 pb-1.5 text-[10px] text-slate-400 dark:text-slate-500">
          骨年齢換算表：日本人小児骨年齢アトラス（日本小児内分泌学会／日本成長学会［骨年齢委員会］）
          <br className="sm:hidden" />
          <span className="whitespace-nowrap sm:before:content-['／_'] ">骨の画像：</span>
          <a href="https://www.medicalmac.com/bone.htm" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-600 dark:hover:text-slate-300 mx-1">medical macintosh (Y. Yamamoto M.D.)</a>
        </div>
      </div>
    </div>
  );
}
