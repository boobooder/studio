
import { AuthProvider } from "@/hooks/use-auth";
import Dashboard from "@/components/dashboard";

export default function Home() {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );
}
