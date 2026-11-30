import { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PASSSY_URL } from "@/lib/config";
import { useVaultStore } from "@/stores/vault-store";
import { VaultItem } from "./vault-item";
import { VaultSearch } from "./vault-search";

export function VaultList() {
  const { records, loading, error, searchQuery, setSearchQuery, fetchRecords } =
    useVaultStore();

  useEffect(() => {
    fetchRecords();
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
          {filtered.map((record) => (
            <VaultItem key={record.id} record={record} />
          ))}
        </div>
      )}
    </div>
  );
}
