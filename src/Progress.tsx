import { LoaderCircle } from "lucide-react";
import type { ReadProgress } from "./assistant";
export function Progress({
  pending,
  progress,
}: {
  pending: string;
  progress?: ReadProgress;
}) {
  if (!pending) return null;
  const title = progress?.stage || pending;
  return (
    <div className="progressBox">
      <div className="spread">
        <span role="status">
          <LoaderCircle size={17} aria-hidden />
          {title}
        </span>
        {progress?.percent != null && <b>{progress.percent}%</b>}
      </div>
      <progress value={progress?.percent} max={100} aria-label={title} />
    </div>
  );
}
