"use client";

import { useState } from "react";
import {
  FaCaretLeft,
  FaCaretRight,
  FaChevronDown,
  FaChevronRight,
  FaMagnifyingGlass,
} from "react-icons/fa6";
import { FiPlusCircle } from "react-icons/fi";
import { usePazzaStore } from "@/app/(kambaz)/store/pazzaStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import PostListItem from "./PostListItem";
import { groupPostsByDate } from "../utils/dates";
import { htmlToText } from "../utils/text";

const STICKY = "sticky top-[5.75rem]";
const LOPC_BAR = "flex h-9 items-center rounded-lg border bg-gray-100 px-2";

export default function PostListSidebar() {
  const posts = usePazzaStore((state) => state.posts);
  const selectedFolderId = usePazzaStore((state) => state.selectedFolderId);
  const search = usePazzaStore((state) => state.search);
  const setSearch = usePazzaStore((state) => state.setSearch);
  const openNewPost = usePazzaStore((state) => state.openNewPost);
  const { currentUser } = useAccountContext();

  const [open, setOpen] = useState(true);
  const [unreadIds, setUnreadIds] = useState<string[] | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  if (!open) {
    return (
      <div className={`${STICKY} ${LOPC_BAR} shrink-0`}>
        <button
          type="button"
          title="Show list of posts"
          aria-label="Show list of posts"
          onClick={() => setOpen(true)}
          className="text-gray-600 hover:text-gray-900"
        >
          <FaCaretRight className="text-lg" />
        </button>
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const visiblePosts = posts.filter(
    (post) =>
      (!selectedFolderId || post.folders.includes(selectedFolderId)) &&
      (!unreadIds || unreadIds.includes(post._id)) &&
      (!query ||
        post.summary.toLowerCase().includes(query) ||
        htmlToText(post.details).toLowerCase().includes(query)),
  );
  const groups = groupPostsByDate(visiblePosts);

  const toggleGroup = (key: string) =>
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleUnread = () =>
    setUnreadIds(
      unreadIds
        ? null
        : posts
            .filter((post) => !!currentUser && !post.readBy.includes(currentUser._id))
            .map((post) => post._id),
    );

  return (
    <div
      id="wd-pazza-post-list"
      className={`${STICKY} flex h-[calc(100vh-6.5rem)] w-[22rem] shrink-0 flex-col gap-3`}
    >
      <div className={`${LOPC_BAR} text-sm`}>
        <button
          type="button"
          title="Hide list of posts"
          aria-label="Hide list of posts"
          onClick={() => setOpen(false)}
          className="border-r border-gray-300 pr-2 text-gray-600 hover:text-gray-900"
        >
          <FaCaretLeft className="text-lg" />
        </button>
        <button
          id="wd-pazza-unread"
          type="button"
          aria-pressed={!!unreadIds}
          onClick={toggleUnread}
          className={`ml-2 rounded px-2 py-0.5 ${
            unreadIds
              ? "bg-white font-semibold text-(--pazza-blue) shadow-sm"
              : "text-gray-700 hover:text-gray-900"
          }`}
        >
          Unread
        </button>
      </div>

      <div className="flex gap-2">
        <button
          id="wd-pazza-new-post"
          type="button"
          onClick={openNewPost}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-(--pazza-blue) px-4 py-2 font-medium text-white hover:bg-(--pazza-blue-dark)"
        >
          <FiPlusCircle className="text-lg" />
          New Post
        </button>
        <div className="relative min-w-0 flex-1">
          <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <label htmlFor="wd-pazza-search" className="sr-only">
            Search posts
          </label>
          <input
            id="wd-pazza-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts..."
            className="h-full w-full rounded-lg border py-2 pl-9 pr-2"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-white">
        {groups.length === 0 && (
          <p className="p-4 text-sm text-gray-500">
            {posts.length === 0 ? "No posts yet." : "No posts match."}
          </p>
        )}
        {groups.map((group) => {
          const collapsed = !!collapsedGroups[group.key];
          return (
            <div key={group.key}>
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                aria-expanded={!collapsed}
                className="flex w-full items-center gap-2 border-b bg-gray-100 px-3 py-1.5 text-left font-semibold text-gray-700"
              >
                {collapsed ? <FaChevronRight className="text-xs" /> : <FaChevronDown className="text-xs" />}
                {group.label}
              </button>
              {!collapsed && group.posts.map((post) => <PostListItem key={post._id} post={post} />)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
