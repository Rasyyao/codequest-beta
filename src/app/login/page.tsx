import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function LoginPage() {
  const supabaseEnabled = isSupabaseConfigured();

  if (supabaseEnabled) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect("/roadmap");
  }

  return (
    <main className="login-page">
      <section className="login-hero" aria-label="CodeQuest introduction">
        <div className="brand-lockup">
          <span>Code</span>Quest
        </div>
        <h1>Train web fundamentals one checkpoint at a time.</h1>
        <p>
          HTML structure, CSS styling, JavaScript interaction, and DOM work in a
          focused classroom flow.
        </p>
        <div className="code-tile" aria-hidden="true">
          <span>&lt;button&gt;Start Game&lt;/button&gt;</span>
          <span>.card {"{ border-radius: 12px; }"}</span>
          <span>{'element.classList.add("active")'}</span>
        </div>
      </section>
      <AuthForm supabaseEnabled={supabaseEnabled} />
    </main>
  );
}
