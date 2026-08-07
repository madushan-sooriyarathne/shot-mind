"use client";

import type { screenshots } from "@db/schema";
import type { InferSelectModel } from "drizzle-orm";
import { X } from "lucide-react";

type Screenshot = InferSelectModel<typeof screenshots>;

interface DetailModalProps {
  screenshot: Screenshot;
  onClose: () => void;
}

export function DetailModal({ screenshot, onClose }: DetailModalProps) {
  if (!screenshot) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-black/60 backdrop-blur-xs p-4 sm:p-6">
      <div className="bg-pure-white rounded-3xl border border-mist/80 shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative">
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 z-10 p-2 bg-pure-white/90 border border-mist text-ink-black rounded-full hover:bg-porcelain transition-all cursor-pointer shadow-xs"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="w-full md:w-1/2 bg-porcelain flex items-center justify-center overflow-hidden p-6">
          {screenshot.publicUrl ? (
            // biome-ignore lint/performance/noImgElement: External user-generated content URL
            <img
              src={screenshot.publicUrl}
              alt={screenshot.title || "Screenshot"}
              className="max-h-full max-w-full object-contain rounded-2xl shadow-lg"
            />
          ) : (
            <div className="text-stone font-medium text-sm">No Image Available</div>
          )}
        </div>
        <div className="w-full md:w-1/2 p-6 sm:p-8 overflow-y-auto flex flex-col gap-5 bg-pure-white">
          <div>
            <span className="text-xs uppercase tracking-widest font-semibold text-stone block mb-1">
              Screenshot Details
            </span>
            <h2 className="text-2xl font-bold text-ink-black tracking-tight">
              {screenshot.title || "Untitled Screenshot"}
            </h2>
          </div>

          {screenshot.tags && screenshot.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {screenshot.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-porcelain border border-mist text-stone text-xs font-medium rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div>
            <h3 className="text-xs uppercase tracking-wider font-semibold text-stone mb-1.5">
              AI Summary
            </h3>
            <p className="text-sm text-ink-black leading-relaxed bg-porcelain/60 p-4 rounded-2xl border border-mist/50">
              {screenshot.summary || "No summary available."}
            </p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-wider font-semibold text-stone mb-1.5">
              Extracted OCR Text
            </h3>
            <div className="bg-porcelain p-4 rounded-2xl text-xs font-mono text-stone border border-mist/50 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
              {screenshot.ocrText || "No text extracted."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
