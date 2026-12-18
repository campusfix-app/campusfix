import { useState } from "react";
import { ImageOff } from "lucide-react";

function IssuePhoto({ src, alt }) {
  const [failed, setFailed] = useState(false);

  // No photo at all: render nothing, layout stays clean
  if (!src) return null;

  // Photo exists but broken: show the placeholder
  if (failed) {
    return (
      <div className="grid h-48 w-full place-items-center rounded-3xl border border-line bg-chip text-muted">
        <div className="flex flex-col items-center gap-2">
          <ImageOff size={28} aria-hidden="true" />
          <span className="text-sm font-medium">Photo unavailable</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="h-48 w-full rounded-3xl border border-line object-cover"
    />
  );
}

export default IssuePhoto;
