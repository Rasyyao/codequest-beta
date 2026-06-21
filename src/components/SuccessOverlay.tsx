"use client";

import Link from "next/link";

interface SuccessOverlayProps {
  nextLevelId: string | null;
  onClose: () => void;
}

export default function SuccessOverlay({ nextLevelId, onClose }: SuccessOverlayProps) {
  return (
    <div className="success-overlay" role="dialog" aria-modal="true">
      <div className="success-panel">
        <span className="eyebrow">Level complete</span>
        <h2>Checkpoint saved.</h2>
        <p>
          Your solution passed the target checks. Keep moving while the concept is
          still fresh.
        </p>
        <div className="success-actions">
          {nextLevelId ? (
            <Link className="primary-button" href={`/level/${nextLevelId}`}>
              Next level
            </Link>
          ) : (
            <Link className="primary-button" href="/roadmap">
              Back to roadmap
            </Link>
          )}
          <button className="ghost-button" type="button" onClick={onClose}>
            Stay here
          </button>
        </div>
      </div>
    </div>
  );
}
