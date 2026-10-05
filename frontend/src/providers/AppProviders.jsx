import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth/authContext";
import { AssistantProvider } from "@/components/voice/AssistantFlow";

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <AssistantProvider>
        {children}
        <Toaster position="top-center" richColors closeButton />
      </AssistantProvider>
    </AuthProvider>
  );
}
