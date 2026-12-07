"use client";

import { usePazzaStore } from "@/app/(kambaz)/store/pazzaStore";

export default function FolderFilters() {
  const folders = usePazzaStore((state) => state.folders);
  const selectedFolderId = usePazzaStore((state) => state.selectedFolderId);
  const setSelectedFolderId = usePazzaStore((state) => state.setSelectedFolderId);

  return (
    <div
      id="wd-pazza-folder-filters"
      className="sticky top-11 z-10 flex h-9 items-center gap-1 overflow-x-auto whitespace-nowrap bg-(--pazza-blue-dark) px-4 text-sm text-white"
    >
      {folders.map((folder) => {
        const selected = folder._id === selectedFolderId;
        return (
          <button
            key={folder._id}
            type="button"
            aria-pressed={selected}
            onClick={() => setSelectedFolderId(selected ? null : folder._id)}
            className={
              selected
                ? "rounded bg-white px-2 py-0.5 font-semibold text-(--pazza-blue-dark)"
                : "rounded px-2 py-0.5 hover:bg-white/15"
            }
          >
            {folder.name}
          </button>
        );
      })}
    </div>
  );
}
