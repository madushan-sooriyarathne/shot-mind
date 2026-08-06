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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative">
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 rounded-full hover:bg-gray-200"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="w-full md:w-1/2 bg-gray-100 flex items-center justify-center overflow-hidden">
          {screenshot.publicUrl ? (
            // biome-ignore lint/performance/noImgElement: External user-generated content URL
            <img
              src={screenshot.publicUrl}
              alt={screenshot.title || "Screenshot"}
              className="max-h-full object-contain"
            />
          ) : (
            <div className="text-gray-400">No Image</div>
          )}
        </div>
        <div className="w-full md:w-1/2 p-6 overflow-y-auto">
          <h2 className="text-2xl font-bold mb-2">{screenshot.title || "Untitled"}</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {screenshot.tags?.map((tag: string) => (
              <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                {tag}
              </span>
            ))}
          </div>
          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-1">Summary</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              {screenshot.summary || "No summary available."}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Extracted Text</h3>
            <div className="bg-gray-50 p-3 rounded text-xs font-mono text-gray-600 whitespace-pre-wrap">
              {screenshot.ocrText || "No text extracted."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
