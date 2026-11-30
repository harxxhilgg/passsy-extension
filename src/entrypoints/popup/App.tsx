import { useEffect } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { VaultList } from "@/components/vault/vault-list";
import { useAuthStore } from "@/stores/auth-store";

export default function App() {
  const { loggedIn, loading, fetchSession } = useAuthStore();

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  return (
    <TooltipProvider>
      <div className="flex h-120 min-h-screen w-90 flex-col justify-between gap-3 bg-zinc-100 dark:bg-zinc-900">
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <Header />
          {!loading && !loggedIn && <SignInPrompt />}
          {!loading && loggedIn && <VaultList />}
        </div>

        <div className="shrink-0">
          <Footer />
        </div>

        <Toaster position="bottom-center" duration={2000} />
      </div>
    </TooltipProvider>
  );
}
