"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import CodeEditor from "@/components/CodeEditor";
import PreviewFrame from "@/components/PreviewFrame";
import SuccessOverlay from "@/components/SuccessOverlay";
import { createClient } from "@/lib/supabase/client";
import type { Level, TargetEvaluation } from "@/lib/types";

interface LevelPlayerProps {
  level: Level;
  userId: string;
  initialCompleted: boolean;
  nextLevelId: string | null;
  supabaseEnabled: boolean;
}

export default function LevelPlayer({
  level,
  userId,
  initialCompleted,
  nextLevelId,
  supabaseEnabled,
}: LevelPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [code, setCode] = useState(level.initial_code);
  const [checking, setChecking] = useState(false);
  const [completed, setCompleted] = useState(initialCompleted);
  const [showSuccess, setShowSuccess] = useState(initialCompleted);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function checkSolution() {
    setChecking(true);
    setFeedback(null);
    setFailed(false);

    await new Promise((resolve) => window.setTimeout(resolve, 80));

    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) {
      setFeedback("Preview is still loading. Try again in a moment.");
      setFailed(true);
      setChecking(false);
      return;
    }

    const result = await requestPreviewEvaluation(iframe, level.target_evaluation);
    if (!result.passed) {
      setFeedback(result.message ?? "Not yet. Check the instruction and preview.");
      setFailed(true);
      setChecking(false);
      window.setTimeout(() => setFailed(false), 450);
      return;
    }

    await saveProgress();
    setCompleted(true);
    setShowSuccess(true);
    setFeedback("Passed.");
    setChecking(false);
  }

  async function saveProgress() {
    if (!supabaseEnabled) {
      const raw = window.localStorage.getItem("codequest:demo-progress");
      const ids = raw ? (JSON.parse(raw) as string[]) : [];
      if (!ids.includes(level.id)) {
        window.localStorage.setItem(
          "codequest:demo-progress",
          JSON.stringify([...ids, level.id]),
        );
        window.dispatchEvent(new Event("codequest-progress"));
      }
      return;
    }

    const supabase = createClient();
    await supabase.from("progress").upsert(
      {
        user_id: userId,
        level_id: level.id,
        completed: true,
        completed_at: new Date().toISOString(),
        attempts: 1,
      },
      { onConflict: "user_id,level_id" },
    );
  }

  return (
    <main className="player-page">
      <header className="app-header">
        <Link className="brand" href="/roadmap">
          <span>Code</span>Quest
        </Link>
        <div className="header-actions">
          {completed ? <span className="status-pill">Completed</span> : null}
          <Link className="ghost-button" href="/roadmap">
            Roadmap
          </Link>
        </div>
      </header>

      <section className="player-layout">
        <aside className="lesson-brief">
          <span className="eyebrow">
            {level.zone} / {level.id}
          </span>
          <h1>{level.title}</h1>
          <p>{level.instruction}</p>
          {level.hint ? (
            <details>
              <summary>Hint</summary>
              <p>{level.hint}</p>
            </details>
          ) : null}
          <button
            className="primary-button wide"
            type="button"
            onClick={checkSolution}
            disabled={checking}
          >
            {checking ? "Checking..." : "Check solution"}
          </button>
          {feedback ? (
            <p className={`feedback ${failed ? "bad" : "good"}`}>{feedback}</p>
          ) : null}
        </aside>

        <section className={`workbench ${failed ? "shake" : ""}`}>
          <div className="pane editor-pane">
            <div className="pane-header">
              <span>editor.html</span>
              <small>Tab inserts two spaces</small>
            </div>
            <CodeEditor value={code} onChange={setCode} />
          </div>
          <div className="pane preview-pane">
            <div className="pane-header">
              <span>Preview</span>
              <small>Live iframe</small>
            </div>
            <PreviewFrame ref={iframeRef} code={code} />
          </div>
        </section>
      </section>

      {showSuccess ? (
        <SuccessOverlay nextLevelId={nextLevelId} onClose={() => setShowSuccess(false)} />
      ) : null}
    </main>
  );
}

function requestPreviewEvaluation(
  iframe: HTMLIFrameElement,
  rule: TargetEvaluation,
): Promise<{ passed: boolean; message?: string }> {
  return new Promise((resolve) => {
    const id = crypto.randomUUID?.() ?? String(Date.now());
    const timeout = window.setTimeout(() => {
      window.removeEventListener("message", handleMessage);
      resolve({ passed: false, message: "Preview did not respond. Try again." });
    }, 900);

    function handleMessage(event: MessageEvent) {
      if (event.source !== iframe.contentWindow) return;
      const data = event.data as {
        source?: string;
        type?: string;
        id?: string;
        result?: { passed: boolean; message?: string };
      };
      if (
        data.source !== "codequest-preview" ||
        data.type !== "evaluation-result" ||
        data.id !== id
      ) {
        return;
      }

      window.clearTimeout(timeout);
      window.removeEventListener("message", handleMessage);
      resolve(data.result ?? { passed: false });
    }

    window.addEventListener("message", handleMessage);
    iframe.contentWindow?.postMessage(
      { source: "codequest", type: "evaluate", id, rule },
      "*",
    );
  });
}
