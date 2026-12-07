"use client";

import DOMPurify from "dompurify";
import "react-quill-new/dist/quill.snow.css";

export default function SafeHtml({
  html,
  className = "",
}: {
  html: string;
  className?: string;
}) {
  const clean = typeof window === "undefined" ? "" : DOMPurify.sanitize(html);
  return (
    <div className="ql-snow">
      <div
        className={`ql-editor pazza-html ${className}`}
        dangerouslySetInnerHTML={{ __html: clean }}
      />
    </div>
  );
}
