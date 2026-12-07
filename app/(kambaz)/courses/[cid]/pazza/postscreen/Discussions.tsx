"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { FiMessageCircle } from "react-icons/fi";
import { FaCircleUser } from "react-icons/fa6";
import { usePazzaStore, type PazzaDiscussion } from "@/app/(kambaz)/store/pazzaStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import * as client from "../client";
import ActionsMenu from "../utils/ActionsMenu";
import { canModify, isInstructor } from "../utils/auth";
import { authorName, errorMessage, plural } from "../utils/text";
import { formatTimestamp } from "../utils/dates";

type ChildrenOf = Map<string | null, PazzaDiscussion[]>;
type DiscussionActions = {
  add: (text: string, parent: string | null) => Promise<void>;
  save: (discussion: PazzaDiscussion, text: string) => Promise<void>;
  setResolved: (discussion: PazzaDiscussion, resolved: boolean) => Promise<void>;
  remove: (discussion: PazzaDiscussion) => Promise<void>;
};

export default function Discussions({ postId }: { postId: string }) {
  const [discussions, setDiscussions] = useState<PazzaDiscussion[]>([]);
  const [loaded, setLoaded] = useState(false);
  const post = usePazzaStore((state) => state.posts.find((p) => p._id === postId));
  const updatePost = usePazzaStore((state) => state.updatePost);

  useEffect(() => {
    let ignore = false;
    client
      .findDiscussionsForPost(postId)
      .then((data) => {
        if (ignore) return;
        setDiscussions(data);
        setLoaded(true);
      })
      .catch(console.error);
    return () => {
      ignore = true;
    };
  }, [postId]);

  const unresolvedCount = discussions.filter((d) => d.parent === null && !d.resolved).length;
  useEffect(() => {
    if (loaded && post && (post.unresolvedFollowups ?? 0) !== unresolvedCount) {
      updatePost({ ...post, unresolvedFollowups: unresolvedCount });
    }
  }, [loaded, post, unresolvedCount, updatePost]);

  const childrenOf: ChildrenOf = useMemo(() => {
    const map: ChildrenOf = new Map();
    for (const d of discussions) {
      const siblings = map.get(d.parent) ?? [];
      siblings.push(d);
      map.set(d.parent, siblings);
    }
    return map;
  }, [discussions]);

  const actions: DiscussionActions = {
    add: async (text, parent) => {
      const created = await client.createDiscussion(postId, text, parent);
      setDiscussions((prev) => [...prev, created]);
    },
    save: async (discussion, text) => {
      await client.updateDiscussion(discussion._id, text);
      setDiscussions((prev) => prev.map((d) => (d._id === discussion._id ? { ...d, text } : d)));
    },
    setResolved: async (discussion, resolved) => {
      await client.setDiscussionResolved(discussion._id, resolved);
      setDiscussions((prev) => prev.map((d) => (d._id === discussion._id ? { ...d, resolved } : d)));
    },
    remove: async (discussion) => {
      if (!window.confirm("Delete this and all of its replies?")) return;
      await client.deleteDiscussion(discussion._id);
      const gone = new Set([discussion._id]);
      for (const id of gone) {
        for (const child of childrenOf.get(id) ?? []) gone.add(child._id);
      }
      setDiscussions((prev) => prev.filter((d) => !gone.has(d._id)));
    },
  };

  const topLevel = childrenOf.get(null) ?? [];

  return (
    <section id="wd-pazza-discussions" className="rounded border border-gray-200 bg-white p-4">
      <h3 className="flex items-center gap-3 text-xl font-bold text-gray-700">
        <FiMessageCircle aria-hidden="true" className="text-2xl" />
        {loaded ? plural(topLevel.length, "Followup Discussion") : "Followup Discussions"}
      </h3>
      {topLevel.length > 0 && (
        <ul className="mt-2 divide-y divide-gray-200">
          {topLevel.map((discussion) => (
            <li key={discussion._id} className="py-4">
              <DiscussionNode discussion={discussion} childrenOf={childrenOf} actions={actions} topLevel />
            </li>
          ))}
        </ul>
      )}
      <NewDiscussion onSubmit={(text) => actions.add(text, null)} />
    </section>
  );
}

const FIELD = "w-full rounded-lg border border-gray-300 px-4 py-2 text-sm placeholder:text-gray-400 focus:border-(--pazza-blue) focus:outline-none";
const PRIMARY = "rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-3 py-1 text-sm text-white disabled:opacity-50";
const SECONDARY = "rounded border border-gray-300 bg-white px-3 py-1 text-sm hover:bg-gray-50";

function DiscussionNode({
  discussion,
  childrenOf,
  actions,
  topLevel = false,
}: {
  discussion: PazzaDiscussion;
  childrenOf: ChildrenOf;
  actions: DiscussionActions;
  topLevel?: boolean;
}) {
  const { currentUser } = useAccountContext();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(discussion.text);
  const [replying, setReplying] = useState(topLevel);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");

  const canEdit = canModify(discussion.author?._id, currentUser);
  const replies = childrenOf.get(discussion._id) ?? [];

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const save = () => {
    if (!editText.trim()) {
      setError("A discussion cannot be empty");
      return;
    }
    run(async () => {
      await actions.save(discussion, editText.trim());
      setEditing(false);
    });
  };

  const submitReply = (e: FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    run(async () => {
      await actions.add(reply.trim(), discussion._id);
      setReply("");
      if (!topLevel) setReplying(false);
    });
  };

  const closeReply = () => {
    setReply("");
    if (!topLevel) setReplying(false);
  };

  return (
    <div className="flex gap-3">
      <FaCircleUser aria-hidden="true" className={`shrink-0 text-gray-300 ${topLevel ? "h-8 w-8" : "h-6 w-6"}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-semibold text-gray-800">{authorName(discussion.author)}</span>
          {isInstructor(discussion.author) && (
            <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
              Instr
            </span>
          )}
          <span className="text-gray-500">{formatTimestamp(discussion.createdAt)}</span>
          <div className="ml-auto flex items-center gap-2">
            {topLevel && (
              <ResolvedToggle
                resolved={discussion.resolved}
                onChange={(value) => run(() => actions.setResolved(discussion, value))}
              />
            )}
            {canEdit && !editing && (
              <ActionsMenu
                onEdit={() => {
                  setEditText(discussion.text);
                  setEditing(true);
                }}
                onDelete={() => run(() => actions.remove(discussion))}
              />
            )}
          </div>
        </div>

        {editing ? (
          <div className="mt-2">
            <textarea
              aria-label="Edit text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className={FIELD}
              rows={3}
              autoFocus
            />
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={save} className={PRIMARY}>
                Save
              </button>
              <button type="button" onClick={() => setEditing(false)} className={SECONDARY}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-1 whitespace-pre-wrap text-gray-800">{discussion.text}</p>
        )}
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

        {replies.length > 0 && (
          <div className="mt-3 space-y-3">
            {replies.map((child) => (
              <DiscussionNode key={child._id} discussion={child} childrenOf={childrenOf} actions={actions} />
            ))}
          </div>
        )}

        {replying ? (
          <form onSubmit={submitReply} className="mt-3">
            <input
              type="text"
              aria-label="Reply"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && closeReply()}
              placeholder={topLevel ? "Reply to this followup discussion" : "Reply to this reply"}
              className={FIELD}
              autoFocus={!topLevel}
            />
            {(reply.trim() || !topLevel) && (
              <div className="mt-2 flex gap-2">
                <button type="submit" disabled={!reply.trim()} className={PRIMARY}>
                  Reply
                </button>
                <button type="button" onClick={closeReply} className={SECONDARY}>
                  Cancel
                </button>
              </div>
            )}
          </form>
        ) : (
          <button type="button" onClick={() => setReplying(true)} className="mt-1 text-xs font-medium text-(--pazza-blue) hover:underline">
            Reply
          </button>
        )}
      </div>
    </div>
  );
}

function ResolvedToggle({ resolved, onChange }: { resolved: boolean; onChange: (resolved: boolean) => void }) {
  const options = [
    { value: true, label: "Resolved", on: "bg-green-600 text-white" },
    { value: false, label: "Unresolved", on: "bg-amber-500 text-white" },
  ];
  return (
    <div role="group" aria-label="Resolved status" className="inline-flex overflow-hidden rounded-full border border-gray-300 text-xs">
      {options.map((option) => {
        const selected = resolved === option.value;
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={selected}
            onClick={() => !selected && onChange(option.value)}
            className={`px-3 py-0.5 ${selected ? `${option.on} font-semibold` : "bg-white text-gray-600 hover:bg-gray-50"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function NewDiscussion({ onSubmit }: { onSubmit: (text: string) => Promise<void> }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setText("");
    setError("");
    setOpen(false);
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await onSubmit(text.trim());
      close();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} className="mt-4">
      <label htmlFor="wd-pazza-new-discussion" className="sr-only">
        Start a new followup discussion
      </label>
      <textarea
        id="wd-pazza-new-discussion"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder="Compose a new followup discussion"
        rows={open ? 4 : 1}
        className={`${FIELD} resize-none`}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {open && (
        <div className="mt-2 flex gap-2">
          <button type="submit" disabled={!text.trim()} className={PRIMARY}>
            Post
          </button>
          <button type="button" onClick={close} className={SECONDARY}>
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}
