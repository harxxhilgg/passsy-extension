import {
  CopyrightIcon,
  GithubLogoIcon,
  GlobeSimpleIcon,
} from "@phosphor-icons/react";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { user } from "./data";

export function Footer() {
  return (
    <div className="text-muted-foreground flex items-center justify-between pr-1 pb-1 pl-3">
      <div className="flex flex-row items-center gap-1.5 text-xs">
        <CopyrightIcon className="size-3" />
        <span className="font-medium text-zinc-600 dark:text-zinc-400">
          Passsy
        </span>
        <span className="text-zinc-400 dark:text-zinc-600">&middot;</span>
        <span>2026</span>
      </div>

      <div className="flex flex-row">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hover:bg-transparent!"
              aria-label="Open Passy website"
              onClick={() =>
                window.open(`${user.site}`, "_blank", "noopener,noreferrer")
              }
            >
              <GlobeSimpleIcon className="size-4" weight="regular" />
            </Button>
          </TooltipTrigger>

          <TooltipContent side="top">
            <p>{user.site}</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hover:bg-transparent!"
              aria-label="Open GitHub repository"
              onClick={() =>
                window.open(`${user.github}`, "_blank", "noopener,noreferrer")
              }
            >
              <GithubLogoIcon className="size-4" weight="regular" />
            </Button>
          </TooltipTrigger>

          <TooltipContent side="top">
            <p>{user.github}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
