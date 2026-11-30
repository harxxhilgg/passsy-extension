import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";

export function SignInPrompt() {
  const fetchSession = useAuthStore((s) => s.fetchSession);

  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-6 text-center">
      <p className="text-sm text-muted-foreground">
        Sign in to Passy to access your vault.
      </p>
      <div className="flex items-center gap-2">
        <Button asChild size="sm">
          <a href="http://localhost:3001" target="_blank" rel="noreferrer">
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
