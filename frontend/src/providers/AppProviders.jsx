import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth/authContext";
import { AssistantProvider } from "@/components/voice/AssistantFlow";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function AppProviders({ children }) {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vistara_theme">
      <AuthProvider>
        <TooltipProvider delayDuration={200}>
          <AssistantProvider>
            {children}
            <Toaster position="top-center" richColors closeButton />
          </AssistantProvider>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
