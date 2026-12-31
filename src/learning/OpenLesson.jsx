import React, { lazy, Suspense, useState } from "react";
import "./chapters.css";
const Lesson = lazy(() => import("./Lesson"));
export default function OpenLesson(props) {
  const [open, set] = useState(false);
  return (
    <details className="studyGuide" onToggle={(e) => set(e.currentTarget.open)}>
      <summary>Study the mathematics and source code</summary>
      {open && (
        <Suspense fallback="Opening lesson…">
          <Lesson {...props} />
        </Suspense>
      )}
    </details>
  );
}
