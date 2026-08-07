"use client";

import type { screenshots } from "@db/schema";
import { createClient } from "@lib/supabase/client";
import type { InferSelectModel } from "drizzle-orm";
import { Loader2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DetailModal } from "./detail-modal";

type Screenshot = InferSelectModel<typeof screenshots>;

export function DashboardClient({ initialData }: { initialData: Screenshot[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<Screenshot | null>(null);

  const hasPending = initialData.some((s) => s.status === "pending" || s.status === "processing");

  useEffect(() => {
    if (hasPending) {
      const supabase = createClient();
      const channel = supabase
        .channel("realtime-screenshots")
        .on("postgres_changes", { event: "*", schema: "public", table: "screenshots" }, () => {
          router.refresh();
        })
        .subscribe();
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [hasPending, router]);

  const tags = Array.from(new Set(initialData.flatMap((d) => d.tags || [])));

  const filtered = initialData.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (selectedTag && !item.tags?.includes(selectedTag)) return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !item.title?.toLowerCase().includes(q) &&
        !item.summary?.toLowerCase().includes(q) &&
        !item.ocrText?.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-8">
      {/* Header section */}
      <div className="flex flex-col gap-2">
        <span className="text-xs uppercase tracking-widest font-semibold text-stone">
          ShotMind Vault
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-ink-black">Your Screenshots</h1>
      </div>

      {/* Controls: Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone w-4 h-4" />
          <input
            type="text"
            placeholder="Search title, summary, text..."
            className="pl-10 pr-4 py-2.5 w-full bg-pure-white border border-mist rounded-2xl text-sm text-ink-black placeholder:text-stone focus:outline-none focus:ring-2 focus:ring-voltage-magenta focus:border-transparent transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex bg-pure-white p-1 rounded-full border border-mist shadow-xs">
          {["all", "completed", "processing", "pending", "failed"].map((status) => (
            <button
              key={status}
              type="button"
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full capitalize transition-all cursor-pointer ${
                statusFilter === status
                  ? "bg-ink-black text-pure-white shadow-xs"
                  : "text-stone hover:text-ink-black"
              }`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Tags Filter */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-stone uppercase tracking-wider mr-1">
            Tags:
          </span>
          <button
            type="button"
            className={`px-3 py-1 text-sm font-mono font-medium rounded-full transition-all cursor-pointer ${
              selectedTag === null
                ? "bg-voltage-magenta text-pure-white shadow-xs"
                : "bg-pure-white text-stone border border-mist hover:border-ink-black hover:text-ink-black"
            }`}
            onClick={() => setSelectedTag(null)}
          >
            All Tags
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`px-3 py-1 text-sm font-mono font-medium rounded-full transition-all cursor-pointer ${
                selectedTag === tag
                  ? "bg-voltage-magenta text-pure-white shadow-xs"
                  : "bg-pure-white text-stone border border-mist hover:border-ink-black hover:text-ink-black"
              }`}
              onClick={() => setSelectedTag(tag)}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: Complex interactive card
          <div
            key={item.id}
            className="group border border-mist/60 hover:border-ink-black/20 rounded-xl overflow-hidden bg-pure-white transition-all  cursor-pointer flex flex-col h-full shadow-xs hover:shadow-md"
            onClick={() => setSelectedItem(item)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setSelectedItem(item);
            }}
          >
            {/* Phone mockup panel cradle */}
            <div className="h-56 bg-porcelain flex items-center justify-center relative overflow-hidden p-4">
              {item.publicUrl ? (
                // biome-ignore lint/performance/noImgElement: External user-generated content URL
                <img
                  src={item.publicUrl}
                  alt={item.title || "Screenshot"}
                  className="max-h-full max-w-full object-contain rounded-xl shadow-md group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-stone">
                  <Loader2 className="w-6 h-6 animate-spin text-voltage-magenta" />
                  <span className="text-xs font-medium">Processing screenshot</span>
                </div>
              )}
              <div className="absolute top-3 right-3 flex gap-1">
                <span
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md uppercase tracking-wider ${
                    item.status === "completed"
                      ? "bg-pure-white/90 text-ink-black shadow-xs"
                      : item.status === "processing" || item.status === "pending"
                        ? "bg-peach-bg text-ember-orange"
                        : "bg-signal-red/10 text-signal-red"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="font-bold text-base text-ink-black truncate mb-1">
                {item.title || "Untitled Screenshot"}
              </h3>
              <p className="text-sm text-stone line-clamp-2 mb-4 flex-1 leading-relaxed">
                {item.summary ||
                  (item.status === "pending" ? "Waiting to process..." : "Processing summary...")}
              </p>
              <div className="flex gap-1.5 overflow-hidden mt-auto pt-2">
                {item.tags?.slice(0, 3).map((tag: string) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 bg-porcelain text-stone text-xs font-medium rounded-full truncate border border-mist/50"
                  >
                    #{tag}
                  </span>
                ))}
                {item.tags && item.tags.length > 3 && (
                  <span className="px-2 py-0.5 bg-porcelain text-stone text-xs font-medium rounded-full border border-mist/50">
                    +{item.tags.length - 3}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center text-stone bg-pure-white rounded-3xl border border-mist p-8">
            <p className="text-base font-medium">No screenshots found.</p>
            <p className="text-xs text-stone mt-1">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>

      {selectedItem && (
        <DetailModal screenshot={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
