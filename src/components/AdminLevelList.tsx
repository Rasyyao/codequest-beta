import Link from "next/link";
import type { Level } from "@/lib/types";

interface AdminLevelListProps {
  levels: Level[];
  completionMap: Record<string, number>;
}

const zoneClass: Record<string, string> = {
  "HTML Structure": "zone-html",
  "CSS Styling": "zone-css",
  "JS Interaction": "zone-js",
  "DOM Manipulation": "zone-dom",
};

export default function AdminLevelList({ levels, completionMap }: AdminLevelListProps) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Zone</th>
            <th>Title</th>
            <th>Status</th>
            <th>Completions</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {levels.map((level) => (
            <tr key={level.id}>
              <td className="mono">{level.id}</td>
              <td>
                <span className={`zone-badge ${zoneClass[level.zone] ?? ""}`}>
                  {level.zone}
                </span>
              </td>
              <td>{level.title}</td>
              <td>{level.is_published ? "Published" : "Draft"}</td>
              <td>{completionMap[level.id] ?? 0}</td>
              <td>
                <Link href={`/level/${level.id}`}>Preview</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {levels.length === 0 ? (
        <div className="empty-state">
          <h3>No levels yet</h3>
          <p>Add the first curriculum checkpoint to start the roadmap.</p>
        </div>
      ) : null}
    </div>
  );
}
