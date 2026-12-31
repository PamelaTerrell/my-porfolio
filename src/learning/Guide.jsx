import React from "react";
import "./chapters.css";
export function Chapters({ page, set }) {
  return (
    <div className="chapters" role="group" aria-label="Learning sections">
      {["Experience", "Explore", "Understand", "Source Code", "Experiment"].map(
        (name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={page === i}
            onClick={() => set(i)}
          >
            {name}
          </button>
        ),
      )}
    </div>
  );
}
export function Code({ children }) {
  return (
    <pre tabIndex={0} aria-label="Code example">
      <code>
        {children
          .split(
            /(\/\/[^\n]*|\b(?:const|function|let|export|return|if|fn|var|for|struct|new|Math)\b|\b\d+(?:\.\d+)?\b)/g,
          )
          .map((part, i) =>
            i % 2 ? (
              <span
                key={i}
                style={{
                  color: part.startsWith("/")
                    ? "#abbccc"
                    : /^\d/.test(part)
                      ? "#ffcea4"
                      : "#83e4d9",
                }}
              >
                {part}
              </span>
            ) : (
              part
            ),
          )}
      </code>
    </pre>
  );
}
