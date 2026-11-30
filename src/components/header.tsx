import { useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { generateQuickPassword } from "@/lib/password";
import { useAuthStore } from "@/stores/auth-store";
import { useVaultStore } from "@/stores/vault-store";

export function Header() {
  const { loggedIn, loading, user, fetchSession } = useAuthStore();
  const fetchRecords = useVaultStore((s) => s.fetchRecords);
  const [refreshing, setRefreshing] = useState(false);

  const hasUserSlot = loading || (loggedIn && Boolean(user));

  const handleGeneratePassword = async () => {
    const password = generateQuickPassword(8);
    try {
      await navigator.clipboard.writeText(password);
      toast.success("Password generated and copied");
    } catch {
      toast.error("Failed to copy password");
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchSession(true);
      if (useAuthStore.getState().loggedIn) {
        await fetchRecords(true);
      }
      toast.success("Vault refreshed");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      className={`flex items-center justify-between pt-1 pl-4 ${hasUserSlot ? "pr-2" : "pr-3"}`}
    >
      <h1 className="text-muted-foreground text-lg italic">Passsy</h1>

      <div className="flex items-center gap-1">
        {loggedIn && !loading && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={handleRefresh}
                disabled={refreshing}
                aria-label="Refresh vault"
                className="text-muted-foreground hover:text-foreground rounded-full"
              >
                <RefreshCw
                  className={`size-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Refresh vault</p>
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleGeneratePassword}
              aria-label="Generate 8-character password and copy to clipboard"
              className="text-muted-foreground hover:text-foreground rounded-full"
            >
              <Sparkles className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Generate &amp; copy password</p>
          </TooltipContent>
        </Tooltip>

        {loading ? (
          <Skeleton className="h-10 w-[92.09px] rounded-full" />
        ) : (
          loggedIn &&
          user && (
            <HoverCard closeDelay={500}>
              <HoverCardTrigger className="flex cursor-default items-center gap-2 rounded-full p-2 duration-500 hover:bg-zinc-800">
                <Avatar className="size-6">
                  <AvatarImage
                    src={user.avatarUrl ?? undefined}
                    alt={user.name ?? "User"}
                  />
                  <AvatarFallback>
                    {(user.name ?? user.email ?? "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <span className="text-sm font-medium">{user.name}</span>
              </HoverCardTrigger>

              <HoverCardContent
                side="bottom"
                align="end"
                className="w-50 border-none bg-zinc-800 px-3 py-3 text-zinc-100"
              >
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-zinc-400">{user.email}</p>
              </HoverCardContent>
            </HoverCard>
          )
        )}
      </div>
    </div>
  );
}
