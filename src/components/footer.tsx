import {
  CopyrightIcon,
  GithubLogoIcon,
  GlobeSimpleIcon,
} from "@phosphor-icons/react";
import { Button } from "./ui/button";
import { user } from "./data";

export function Footer() {
  return (
    <div className="text-muted-foreground flex justify-between pr-1 pl-3">
      <div className="flex flex-row items-center gap-1">
        <CopyrightIcon className="size-3" />
        <span>Passy</span>
      </div>

      <div className="flex flex-row">
        <Button
          variant="ghost"
          size="icon"
          className="hover:bg-transparent!"
          onClick={() =>
            window.open(`${user.site}`, "_blank", "noopener,noreferrer")
          }
          title={user.site}
        >
          <GlobeSimpleIcon className="size-4" weight="regular" />
        </Button>

        <Button
          variant="ghost"
          size="icon-lg"
          className="hover:bg-transparent!"
          onClick={() =>
            window.open(`${user.github}`, "_blank", "noopener,noreferrer")
          }
          title={user.github}
        >
          <GithubLogoIcon className="size-4" weight="regular" />
        </Button>
      </div>
    </div>
  );
}
