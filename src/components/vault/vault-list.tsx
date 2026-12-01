import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PASSSY_URL } from "@/lib/config";
import { getActiveTabHost, matchesHost } from "@/lib/tabs";
import { useVaultStore } from "@/stores/vault-store";
import { VaultItem } from "./vault-item";
import { VaultSearch } from "./vault-search";

export function VaultList() {
  const { records, loading, error, searchQuery, setSearchQuery, fetchRecords } =
    useVaultStore();
  const [activeHost, setActiveHost] = useState<string | null>(null);

  useEffect(() => {
    void fetchRecords();
    void getActiveTabHost().then(setActiveHost);
  }, [fetchRecords]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.site.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.username?.toLowerCase().includes(q) ?? false),
    );
  }, [records, searchQuery]);

  const { matched, others } = useMemo(() => {
    if (!activeHost || searchQuery.trim()) {
      return { matched: [], others: filtered };
    }

    const siteMatches = [];
    const rest = [];
    for (const record of filtered) {
      if (matchesHost(record.site, activeHost)) {
        siteMatches.push(record);
      } else {
        rest.push(record);
      }
    }
    return { matched: siteMatches, others: rest };
  }, [filtered, activeHost, searchQuery]);

  if (loading) {
    return (
      <div className="flex flex-col gap-2 px-3">
        <Skeleton className="h-8 w-full rounded-md" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-6 text-center">
        <p className="text-sm text-red-500">{error}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fetchRecords()}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-6 text-center">
        <p className="text-muted-foreground text-sm">No saved passwords yet.</p>
        <Button asChild variant="outline" size="sm">
          <a href={PASSSY_URL} target="_blank" rel="noreferrer">
            Open Passsy
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 px-3">
      <VaultSearch value={searchQuery} onChange={setSearchQuery} />

      {filtered.length === 0 ? (
        <p className="text-muted-foreground py-6 text-center text-xs">
          No matching logins.
        </p>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pr-0.5">
          {matched.length > 0 ? (
            <>
              <p className="px-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                For {activeHost}
              </p>
              {matched.map((record) => (
                <VaultItem key={record.id} record={record} canFill />
              ))}
              {others.length > 0 && (
                <p className="text-muted-foreground mt-1.5 px-0.5 text-[11px] font-medium">
                  All logins
                </p>
              )}
              {others.map((record) => (
                <VaultItem key={record.id} record={record} />
              ))}
            </>
          ) : (
            others.map((record) => (
              <VaultItem key={record.id} record={record} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
