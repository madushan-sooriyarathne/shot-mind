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
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search title, summary, text..."
            className="pl-10 pr-4 py-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex bg-gray-100 p-1 rounded-lg">
          {["all", "completed", "processing", "pending", "failed"].map((status) => (
            <button
              key={status}
              type="button"
              className={`px-3 py-1.5 text-sm rounded-md capitalize ${
                statusFilter === status ? "bg-white shadow" : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={`px-3 py-1 text-xs rounded-full ${
              selectedTag === null ? "bg-gray-800 text-white" : "bg-gray-200 text-gray-700"
            }`}
            onClick={() => setSelectedTag(null)}
          >
            All Tags
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`px-3 py-1 text-xs rounded-full ${
                selectedTag === tag
                  ? "bg-blue-600 text-white"
                  : "bg-blue-100 text-blue-800 hover:bg-blue-200"
              }`}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: Complex interactive card
          <div
            key={item.id}
            className="border rounded-xl overflow-hidden bg-white hover:shadow-lg transition-shadow cursor-pointer flex flex-col h-full"
            onClick={() => setSelectedItem(item)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setSelectedItem(item);
            }}
          >
            <div className="h-48 bg-gray-100 flex items-center justify-center relative overflow-hidden">
              {item.publicUrl ? (
                // biome-ignore lint/performance/noImgElement: External user-generated content URL
                <img src={item.publicUrl} alt="Thumbnail" className="w-full h-full object-cover" />
              ) : (
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              )}
              <div className="absolute top-2 right-2 flex gap-1">
                <span className="px-2 py-1 text-xs rounded-md bg-white/90 shadow-sm capitalize font-medium">
                  {item.status}
                </span>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <h3 className="font-semibold truncate mb-1">{item.title || "Untitled"}</h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">
                {item.summary ||
                  (item.status === "pending" ? "Waiting to process..." : "Processing...")}
              </p>
              <div className="flex gap-1 overflow-hidden mt-auto">
                {item.tags?.slice(0, 3).map((tag: string) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded-full truncate"
                  >
                    {tag}
                  </span>
                ))}
                {item.tags?.length > 3 && (
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded-full">
                    +{item.tags.length - 3}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500">No screenshots found.</div>
        )}
      </div>

      {selectedItem && (
        <DetailModal screenshot={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
