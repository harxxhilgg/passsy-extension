import { Button } from "@/components/ui/button";
import { PASSSY_URL } from "@/lib/config";
import { useAuthStore } from "@/stores/auth-store";

export function SignInPrompt() {
  const fetchSession = useAuthStore((s) => s.fetchSession);

  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-6 text-center">
      <p className="text-muted-foreground text-sm">
        Sign in to Passy to access your vault.
      </p>
      <div className="flex items-center gap-2">
        <Button asChild size="sm">
          <a href={PASSSY_URL} target="_blank" rel="noreferrer">
            Sign in
          </a>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fetchSession()}
        >
          Refresh
        </Button>
      </div>
    </div>
  );
}
