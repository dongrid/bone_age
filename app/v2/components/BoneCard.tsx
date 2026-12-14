"use client";

import { useRef, useState } from "react";
import type { BoneDefinition, Stage } from "@/lib/data/boneAge";
import { stageImagePath } from "@/lib/data/boneAge";

interface Props {
  bone: BoneDefinition;
  selectedStage: number | undefined;
  onSelect: (stageIndex: number) => void;
  scrollRef?: (el: HTMLDivElement | null) => void;
  onScroll?: () => void;
  accent?: "blue" | "violet";
}

interface StageBtnProps {
  bone: BoneDefinition;
  stage: Stage;
  idx: number;
  active: boolean;
  onSelect: (idx: number) => void;
  accent: "blue" | "violet";
}

function StageButton({ bone, stage, idx, active, onSelect, accent }: StageBtnProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [textWidth, setTextWidth] = useState(100);
  const imgSrc = stageImagePath(bone, stage);
  const criteria = bone.criteria[stage];

  void accent;
  const activeBtn = "border-accent bg-accent-soft";
  const activeLabel = "text-accent";

  return (
    <button
      onClick={() => onSelect(idx)}
      className={`flex flex-col items-center rounded-md border-2 transition-colors shrink-0 px-0.5 py-1 ${
        active ? activeBtn : "border-transparent hover:bg-slate-100 dark:hover:bg-slate-800"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={imgSrc}
        alt={`${bone.nameEn} stage ${stage}`}
        className="h-32 w-auto"
        loading="lazy"
        onLoad={() => {
          const img = imgRef.current;
          if (!img || !img.naturalHeight) return;
          setTextWidth(Math.max(100, Math.round(img.naturalWidth * 128 / img.naturalHeight)));
        }}
      />

      <span
        className={`mt-1 text-sm font-bold ${
          active ? activeLabel : "text-slate-500 dark:text-slate-400"
        }`}
      >
        {stage}
      </span>

      <span
        className="mt-0.5 text-xs leading-tight text-slate-500 dark:text-slate-400 text-center"
        style={{ width: textWidth, whiteSpace: "pre-line" }}
      >
        {criteria ? criteria.replace(/ \/ /g, "\n") : "\u00A0"}
      </span>
    </button>
  );
}

export default function BoneCard({ bone, selectedStage, onSelect, scrollRef, onScroll, accent = "blue" }: Props) {
  const isSelected = selectedStage !== undefined;
  const borderActive = "border-accent";

  return (
    <div
      className={`rounded-lg border bg-white dark:bg-slate-900 p-3 transition-colors ${
        isSelected ? borderActive : "border-slate-200 dark:border-slate-800"
      }`}
    >
      <div className="mb-2 flex items-baseline gap-2">
        <span className="card-title">
          {bone.nameJa}
        </span>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          {bone.nameEn}
        </span>
      </div>

      <div ref={scrollRef} onScroll={onScroll} className="flex gap-px overflow-x-auto">
        {bone.stages.map((stage: Stage, idx: number) => (
          <StageButton
            key={stage}
            bone={bone}
            stage={stage}
            idx={idx}
            active={selectedStage === idx}
            onSelect={onSelect}
            accent={accent}
          />
        ))}
      </div>
    </div>
  );
}
