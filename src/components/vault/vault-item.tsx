import { useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Pin,
  User,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { autofillActiveTab } from "@/lib/autofill";
import type { VaultRecord } from "@/stores/vault-store";

type VaultItemProps = {
  record: VaultRecord;
  canFill?: boolean;
};

export function VaultItem({ record, canFill = false }: VaultItemProps) {
  const [revealed, setRevealed] = useState(false);
  const [filling, setFilling] = useState(false);
  const [copiedField, setCopiedField] = useState<"id" | "password" | null>(
    null,
  );

  const identifier = record.username?.trim() || record.email;

  const handleFill = async () => {
    if (filling) return;
    setFilling(true);
    try {
      const result = await autofillActiveTab(identifier, record.password);
      if (result.ok) {
        toast.success(`Filled login for ${record.site}`);
      } else {
        toast.error(result.reason);
      }
    } finally {
      setFilling(false);
    }
  };

  const copyValue = async (
    value: string,
    field: "id" | "password",
    label: string,
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => {
        setCopiedField((curr) => (curr === field ? null : curr));
      }, 1500);
    } catch {
      toast.error(`Failed to copy ${label.toLowerCase()}`);
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white/70 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-800/50">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {record.isPinned && (
            <Pin
              className="size-3 shrink-0 text-amber-500"
              aria-label="Pinned"
            />
          )}
          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {record.site}
          </p>
        </div>

        <p className="text-muted-foreground truncate text-xs">
          {revealed ? (
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              {record.password}
            </span>
          ) : (
            identifier
          )}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {canFill && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={filling}
                onClick={() => void handleFill()}
                aria-label={`Fill login for ${record.site}`}
                className="mr-1 h-6 gap-1 border-amber-500/40 bg-amber-500/10 px-2 text-[11px] font-medium text-amber-700 hover:bg-amber-500/20 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300 dark:hover:bg-amber-400/20"
              >
                <WandSparkles className="size-3" />
                Fill
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>Fill login on active tab</p>
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setRevealed((prev) => !prev)}
              aria-label={revealed ? "Hide password" : "Show password"}
            >
              {revealed ? (
                <EyeOff className="size-3.5" />
              ) : (
                <Eye className="size-3.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{revealed ? "Hide password" : "Show password"}</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() =>
                copyValue(
                  identifier,
                  "id",
                  record.username ? "Username" : "Email",
                )
              }
              aria-label={record.username ? "Copy username" : "Copy email"}
            >
              {copiedField === "id" ? (
                <Check className="size-3.5 text-green-500" />
              ) : (
                <User className="size-3.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{record.username ? "Copy username" : "Copy email"}</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => copyValue(record.password, "password", "Password")}
              aria-label="Copy password"
            >
              {copiedField === "password" ? (
                <Check className="size-3.5 text-green-500" />
              ) : (
                <div className="relative flex items-center">
                  <KeyRound className="size-3.5" />
                  <Copy className="sr-only" />
                </div>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Copy password</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
