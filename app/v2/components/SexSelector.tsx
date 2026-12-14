"use client";

import type { Sex } from "@/lib/data/boneAge";

interface Props {
  value: Sex;
  onChange: (sex: Sex) => void;
}

export default function SexSelector({ value, onChange }: Props) {
  return (
    <div className="seg">
      {(["boy", "girl"] as Sex[]).map((sex) => (
        <button
          key={sex}
          onClick={() => onChange(sex)}
          type="button"
          aria-pressed={value === sex}
          className="!h-8 sm:!px-5"
        >
          {sex === "boy" ? "男児" : "女児"}
        </button>
      ))}
    </div>
  );
}
