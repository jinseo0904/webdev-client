"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="h-52 rounded border bg-gray-50" />,
});

const MODULES = {
  toolbar: [
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block", "link"],
    ["clean"],
  ],
};

export default function RichTextEditor({
  id,
  value,
  onChange,
  placeholder,
}: {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="pazza-editor bg-white">
      <ReactQuill
        id={id}
        theme="snow"
        modules={MODULES}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
}
