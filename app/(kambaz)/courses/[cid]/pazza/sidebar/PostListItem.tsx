"use client";

import { FaRegFileLines } from "react-icons/fa6";
import { usePazzaStore, type PazzaPost } from "@/app/(kambaz)/store/pazzaStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import * as client from "../client";
import { isInstructor } from "../utils/auth";
import { htmlToText, plural } from "../utils/text";
import { formatListTime } from "../utils/dates";

export default function PostListItem({ post }: { post: PazzaPost }) {
  const selected = usePazzaStore((state) => !state.composing && state.selectedPostId === post._id);
  const openPost = usePazzaStore((state) => state.openPost);
  const updatePost = usePazzaStore((state) => state.updatePost);
  const { currentUser } = useAccountContext();
  const unread = !!currentUser && !post.readBy.includes(currentUser._id);
  const unresolved = post.unresolvedFollowups ?? 0;
  const isQuestion = post.postType === "QUESTION";
  const instructorAnswered = isQuestion && !!post.instructorAnswered;
  const needsInstructor = isQuestion && !instructorAnswered && !isInstructor(post.author);

  const select = () => {
    openPost(post._id);
    client.viewPost(post._id).catch(console.error);
    updatePost({
      ...post,
      views: post.views + 1,
      readBy: unread && currentUser ? [...post.readBy, currentUser._id] : post.readBy,
    });
  };

  return (
    <button
      type="button"
      onClick={select}
      className={`block w-full border-b border-gray-200 px-4 py-3 text-left ${
        selected
          ? "bg-(--pazza-blue-lighter)"
          : needsInstructor
            ? "bg-(--pazza-unanswered) hover:bg-(--pazza-unanswered-hover)"
            : "hover:bg-gray-50"
      }`}
    >
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {unread && (
              <span title="Unread" className="h-2 w-2 shrink-0 rounded-full bg-(--pazza-blue)" />
            )}
            {isInstructor(post.author) && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                Instr
              </span>
            )}
            <span className={`truncate text-gray-800 ${unread ? "font-extrabold" : "font-bold"}`}>
              {post.summary}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-4 text-sm text-gray-700">{htmlToText(post.details)}</p>
          {unresolved > 0 && (
            <span className="mt-2 inline-block rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
              {plural(unresolved, "Unresolved followup")}
            </span>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-sm text-gray-700">{formatListTime(post.createdAt)}</span>
          {instructorAnswered && (
            <span
              title="An instructor has answered"
              className="flex h-5 w-5 items-center justify-center rounded-sm bg-amber-400 text-xs font-bold text-white"
            >
              i
            </span>
          )}
          {!isQuestion && <FaRegFileLines title="Note" className="text-lg text-gray-500" />}
        </div>
      </div>
    </button>
  );
}
