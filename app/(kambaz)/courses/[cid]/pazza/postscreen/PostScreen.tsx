"use client";

import { useState } from "react";
import { usePazzaStore, type PazzaPost, type PostInput } from "@/app/(kambaz)/store/pazzaStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import * as client from "../client";
import PostForm from "./PostForm";
import SafeHtml from "../utils/SafeHtml";
import ActionsMenu from "../utils/ActionsMenu";
import Answers from "./Answers";
import Discussions from "./Discussions";
import { canModify, isInstructor } from "../utils/auth";
import { authorName, errorMessage, plural } from "../utils/text";
import { formatTimestamp } from "../utils/dates";

export default function PostScreen({ post }: { post: PazzaPost }) {
  const folders = usePazzaStore((state) => state.folders);
  const updatePost = usePazzaStore((state) => state.updatePost);
  const deletePost = usePazzaStore((state) => state.deletePost);
  const showClassAtAGlance = usePazzaStore((state) => state.showClassAtAGlance);
  const { currentUser } = useAccountContext();
  const [editing, setEditing] = useState(false);

  const canEdit = canModify(post.author?._id, currentUser);
  const postFolders = folders.filter((folder) => post.folders.includes(folder._id));

  const save = async (input: PostInput) => {
    await client.updatePost(post._id, input);
    updatePost({ ...post, ...input, updatedAt: new Date().toISOString() });
    setEditing(false);
  };

  const remove = async () => {
    if (!window.confirm("Delete this post? Its answers and followup discussions will be deleted too.")) return;
    try {
      await client.deletePost(post._id);
      deletePost(post._id);
      showClassAtAGlance();
    } catch (err) {
      window.alert(errorMessage(err));
    }
  };

  if (editing) {
    return (
      <div className="rounded border bg-gray-50 px-4">
        <PostForm
          initial={post}
          submitLabel={() => "Save Changes"}
          onSubmit={save}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <article id="wd-pazza-post" className="rounded border bg-white">
        <header className="flex items-center gap-3 border-b px-4 py-2 text-sm">
          <span className="font-semibold">{post.postType === "QUESTION" ? "question" : "note"}</span>
          {post.visibility === "INDIVIDUAL" && (
            <span className="rounded bg-gray-200 px-2 text-xs">private</span>
          )}
          <span className="ml-auto rounded bg-gray-700 px-2 py-0.5 text-xs font-semibold text-white">
            {plural(post.views, "view")}
          </span>
          {canEdit && <ActionsMenu onEdit={() => setEditing(true)} onDelete={remove} />}
        </header>

        <div className="px-4 py-3">
          <h2 className="text-2xl font-bold">{post.summary}</h2>
          <SafeHtml html={post.details} className="mt-2" />
          <div className="mt-3 flex flex-wrap gap-1">
            {postFolders.map((folder) => (
              <span key={folder._id} className="rounded bg-(--pazza-blue-light) px-2 text-sm text-(--pazza-blue)">
                {folder.name}
              </span>
            ))}
          </div>
        </div>

        <footer className="flex flex-wrap items-center gap-3 border-t bg-gray-50 px-4 py-2 text-sm">
          {canEdit && (
            <button type="button" onClick={() => setEditing(true)} className="rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-3 py-1 text-white">
              Edit
            </button>
          )}
          <span className="ml-auto text-gray-600">
            Posted by <span className="font-semibold">{authorName(post.author)}</span>
            {isInstructor(post.author) && " (instructor)"} · {formatTimestamp(post.createdAt)}
          </span>
        </footer>
      </article>

      {post.postType === "QUESTION" && <Answers postId={post._id} />}
      <Discussions postId={post._id} />
    </div>
  );
}
