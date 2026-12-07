"use client";

import { FormEvent, useState } from "react";
import { useParams } from "next/navigation";
import { usePazzaStore, type PazzaFolder } from "@/app/(kambaz)/store/pazzaStore";
import * as client from "../client";
import { errorMessage } from "../utils/text";

export default function ManageFolders() {
  const { cid } = useParams<{ cid: string }>();
  const folders = usePazzaStore((state) => state.folders);
  const setFolders = usePazzaStore((state) => state.setFolders);
  const addFolder = usePazzaStore((state) => state.addFolder);
  const updateFolder = usePazzaStore((state) => state.updateFolder);
  const selectedFolderId = usePazzaStore((state) => state.selectedFolderId);
  const setSelectedFolderId = usePazzaStore((state) => state.setSelectedFolderId);

  const [newName, setNewName] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState("");

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) {
      setError("Enter a folder name");
      return;
    }
    try {
      addFolder(await client.createFolder(cid, name));
      setNewName("");
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const startEditing = (folder: PazzaFolder) => {
    setEditingId(folder._id);
    setEditName(folder.name);
    setError("");
  };

  const save = async (folder: PazzaFolder) => {
    const name = editName.trim();
    if (!name) {
      setError("Folder name is required");
      return;
    }
    try {
      await client.renameFolder(folder._id, name);
      updateFolder({ ...folder, name });
      setEditingId(null);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const deleteChecked = async () => {
    if (!window.confirm(`Delete ${checked.length} folder(s)?`)) return;
    try {
      await Promise.all(checked.map((id) => client.deleteFolder(id)));
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setFolders(await client.findFoldersForCourse(cid));
      if (selectedFolderId && checked.includes(selectedFolderId)) setSelectedFolderId(null);
      setChecked([]);
    }
  };

  const toggleChecked = (folderId: string) =>
    setChecked((prev) =>
      prev.includes(folderId) ? prev.filter((id) => id !== folderId) : [...prev, folderId],
    );

  return (
    <div id="wd-pazza-manage-folders" className="max-w-3xl">
      <h3 className="border-b-2 border-gray-700 pb-1 text-xl font-semibold">
        Configure Class Folders
      </h3>
      <p className="mt-2 text-sm text-gray-600">
        Folders keep class content organized. When students and instructors add a new
        post, they must choose at least one folder for it.
      </p>

      <h4 className="mt-4 font-semibold">Create new folders:</h4>
      <form onSubmit={add} className="mt-1 flex gap-2">
        <label htmlFor="wd-pazza-new-folder" className="sr-only">
          New folder name
        </label>
        <input
          id="wd-pazza-new-folder"
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add a folder"
          className="w-64 rounded border px-2 py-1"
        />
        <button type="submit" className="rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-3 py-1 text-white">
          Add Folder
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <h4 className="mt-6 font-semibold">Manage folders:</h4>
      <button
        type="button"
        onClick={deleteChecked}
        disabled={checked.length === 0}
        className="mt-1 rounded border px-3 py-1 text-sm disabled:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Delete selected folders
      </button>
      <ul className="mt-2">
        {folders.map((folder) => {
          const editing = editingId === folder._id;
          return (
            <li key={folder._id} className="flex items-center gap-3 border-b py-1.5">
              <input
                type="checkbox"
                aria-label={`Select ${folder.name}`}
                checked={checked.includes(folder._id)}
                onChange={() => toggleChecked(folder._id)}
              />
              {editing ? (
                <input
                  type="text"
                  aria-label="Folder name"
                  value={editName}
                  autoFocus
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") save(folder);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  className="rounded border px-2 py-0.5"
                />
              ) : (
                <span className="rounded bg-(--pazza-blue-light) px-2 text-(--pazza-blue)">{folder.name}</span>
              )}
              <div className="ml-auto flex gap-1 text-sm">
                {editing ? (
                  <>
                    <button type="button" onClick={() => save(folder)} className="rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-2 py-0.5 text-white">
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="rounded border px-2 py-0.5">
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => startEditing(folder)} className="rounded border px-2 py-0.5 bg-gray-100">
                    Edit
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
