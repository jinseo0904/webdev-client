"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { usePazzaStore } from "@/app/(kambaz)/store/pazzaStore";
import * as client from "./client";
import FolderFilters from "./navigation/FolderFilters";
import PostListSidebar from "./sidebar/PostListSidebar";
import ClassAtAGlance from "./postscreen/ClassAtAGlance";
import NewPost from "./postscreen/NewPost";
import PostScreen from "./postscreen/PostScreen";

export default function PazzaQA() {
  const { cid } = useParams<{ cid: string }>();
  const setPosts = usePazzaStore((state) => state.setPosts);
  const composing = usePazzaStore((state) => state.composing);
  const selectedPost = usePazzaStore((state) =>
    state.posts.find((post) => post._id === state.selectedPostId),
  );

  useEffect(() => {
    let ignore = false;
    client
      .findPostsForCourse(cid)
      .then((posts) => {
        if (!ignore) setPosts(posts);
      })
      .catch((err) => console.error("Failed to load Pazza posts", err));
    return () => {
      ignore = true;
    };
  }, [cid, setPosts]);

  return (
    <div id="wd-pazza-qa">
      <FolderFilters />
      <div className="flex items-start gap-3 pt-3">
        <PostListSidebar />
        <div className="min-w-0 flex-1">
          {composing ? (
            <NewPost />
          ) : selectedPost ? (
            <PostScreen key={selectedPost._id} post={selectedPost} />
          ) : (
            <ClassAtAGlance />
          )}
        </div>
      </div>
    </div>
  );
}
