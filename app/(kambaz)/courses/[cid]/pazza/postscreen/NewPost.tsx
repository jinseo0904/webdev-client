"use client";

import { useParams } from "next/navigation";
import { usePazzaStore, type PostInput } from "@/app/(kambaz)/store/pazzaStore";
import * as client from "../client";
import PostForm from "./PostForm";

export default function NewPost() {
  const { cid } = useParams<{ cid: string }>();
  const addPost = usePazzaStore((state) => state.addPost);
  const openPost = usePazzaStore((state) => state.openPost);
  const showClassAtAGlance = usePazzaStore((state) => state.showClassAtAGlance);
  const selectedFolderId = usePazzaStore((state) => state.selectedFolderId);
  const setSelectedFolderId = usePazzaStore((state) => state.setSelectedFolderId);
  const setSearch = usePazzaStore((state) => state.setSearch);

  const create = async (input: PostInput) => {
    const post = await client.createPost(cid, input);
    addPost(post);
    if (selectedFolderId && !post.folders.includes(selectedFolderId)) setSelectedFolderId(null);
    setSearch("");
    openPost(post._id);
  };

  return (
    <div id="wd-pazza-new-post-screen" className="rounded border bg-gray-50 px-4">
      <PostForm
        submitLabel={(postType) => (postType === "NOTE" ? "Post My Note" : "Post My Question")}
        onSubmit={create}
        onCancel={showClassAtAGlance}
      />
    </div>
  );
}
