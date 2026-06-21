import Link from "next/link";
import { redirect } from "next/navigation";
import { ZONES } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default function NewLevelPage() {
  const supabaseEnabled = isSupabaseConfigured();

  async function createLevel(formData: FormData) {
    "use server";

    if (!isSupabaseConfigured()) return;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "admin") redirect("/roadmap");

    const targetRaw = String(formData.get("target_evaluation") ?? "");
    let targetEvaluation: unknown;
    try {
      targetEvaluation = JSON.parse(targetRaw);
    } catch {
      return;
    }

    await supabase.from("levels").insert({
      id: String(formData.get("id") ?? ""),
      zone: String(formData.get("zone") ?? ""),
      zone_order: Number(formData.get("zone_order") ?? 1),
      level_order: Number(formData.get("level_order") ?? 1),
      title: String(formData.get("title") ?? ""),
      instruction: String(formData.get("instruction") ?? ""),
      hint: String(formData.get("hint") ?? "") || null,
      initial_code: String(formData.get("initial_code") ?? ""),
      target_evaluation: targetEvaluation,
      is_published: formData.get("is_published") === "on",
    });

    redirect("/admin");
  }

  return (
    <main className="app-page">
      <header className="app-header">
        <Link className="brand" href="/admin">
          <span>Code</span>Quest Admin
        </Link>
        <Link className="ghost-button" href="/admin">
          Back
        </Link>
      </header>

      <section className="form-page">
        <div className="section-heading">
          <span className="eyebrow">New checkpoint</span>
          <h1>Add a level</h1>
          {!supabaseEnabled ? (
            <p>This form is disabled in demo mode until Supabase is configured.</p>
          ) : (
            <p>Publish a small, testable task that fits the roadmap order.</p>
          )}
        </div>

        <form className="admin-form" action={createLevel}>
          <label>
            <span>Level ID</span>
            <input name="id" placeholder="html-4" required disabled={!supabaseEnabled} />
          </label>

          <label>
            <span>Zone</span>
            <select name="zone" required disabled={!supabaseEnabled}>
              {ZONES.map((zone) => (
                <option key={zone.zone} value={zone.zone}>
                  {zone.label}
                </option>
              ))}
            </select>
          </label>

          <div className="form-grid">
            <label>
              <span>Zone order</span>
              <input
                name="zone_order"
                type="number"
                min="1"
                max="4"
                required
                disabled={!supabaseEnabled}
              />
            </label>
            <label>
              <span>Level order</span>
              <input
                name="level_order"
                type="number"
                min="1"
                required
                disabled={!supabaseEnabled}
              />
            </label>
          </div>

          <label>
            <span>Title</span>
            <input
              name="title"
              placeholder="Semantic navigation"
              required
              disabled={!supabaseEnabled}
            />
          </label>

          <label>
            <span>Instruction</span>
            <textarea
              name="instruction"
              rows={3}
              placeholder="Create a nav with three links."
              required
              disabled={!supabaseEnabled}
            />
          </label>

          <label>
            <span>Hint</span>
            <input
              name="hint"
              placeholder="Use a <nav> element."
              disabled={!supabaseEnabled}
            />
          </label>

          <label>
            <span>Initial code</span>
            <textarea
              name="initial_code"
              rows={7}
              className="mono-input"
              placeholder="<!-- Starter code -->"
              disabled={!supabaseEnabled}
            />
          </label>

          <label>
            <span>Target evaluation JSON</span>
            <textarea
              name="target_evaluation"
              rows={7}
              className="mono-input"
              placeholder='{"type":"dom_query","selector":"nav a"}'
              required
              disabled={!supabaseEnabled}
            />
          </label>

          <label className="checkbox-label">
            <input
              name="is_published"
              type="checkbox"
              defaultChecked
              disabled={!supabaseEnabled}
            />
            <span>Publish immediately</span>
          </label>

          <button className="primary-button wide" type="submit" disabled={!supabaseEnabled}>
            Create level
          </button>
        </form>
      </section>
    </main>
  );
}
