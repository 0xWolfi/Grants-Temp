"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useCallback, useState } from "react";
import { Badge } from "@/components/ui/badge";

interface SearchFiltersProps {
  categories: string[];
  totalCount: number;
}

export function SearchFilters({ categories, totalCount }: SearchFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const [query, setQuery] = useState(currentQuery);

  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      params.delete("page"); // reset to page 1 on filter change
      router.push(`/dashboard?${params.toString()}`);
    },
    [router, searchParams]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: query });
  };

  const handleCategoryClick = (cat: string) => {
    updateParams({ category: currentCategory === cat ? "" : cat });
  };

  const clearAll = () => {
    setQuery("");
    router.push("/dashboard");
  };

  const hasFilters = currentQuery || currentCategory;

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search projects..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 w-full rounded-lg border border-border bg-card pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-[#FF394A] focus:ring-1 focus:ring-[#FF394A]/30"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              updateParams({ q: "" });
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Filter:</span>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
            className="outline-none"
          >
            <Badge
              variant={currentCategory === cat ? "default" : "outline"}
              className={`cursor-pointer transition-colors ${
                currentCategory === cat
                  ? "bg-[#FF394A] text-white hover:bg-[#e02d3d] border-transparent"
                  : "hover:border-[#FF394A] hover:text-[#FF394A]"
              }`}
            >
              {cat}
            </Badge>
          </button>
        ))}
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-muted-foreground hover:text-[#FF394A] transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        {totalCount} submission{totalCount !== 1 ? "s" : ""}
        {currentQuery && ` matching "${currentQuery}"`}
        {currentCategory && ` in ${currentCategory}`}
      </p>
    </div>
  );
}
