"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface LogoutButtonProps {
  supabaseEnabled: boolean;
}

export default function LogoutButton({ supabaseEnabled }: LogoutButtonProps) {
  const router = useRouter();

  async function logout() {
    if (supabaseEnabled) {
      const supabase = createClient();
      await supabase.auth.signOut();
    } else {
      window.localStorage.removeItem("codequest:demo-role");
    }

    router.push("/login");
    router.refresh();
  }

  return (
    <button className="ghost-button" type="button" onClick={logout}>
      Logout
    </button>
  );
}
