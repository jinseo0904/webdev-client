"use client";

import { create } from "zustand";

// Shapes of the data the Pazza server routes return.

export type PazzaAuthor = {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
};

export type PazzaFolder = {
  _id: string;
  course: string;
  name: string;
  order: number;
};

export type PostType = "QUESTION" | "NOTE";
export type Visibility = "CLASS" | "INDIVIDUAL";

// The fields a client may send when creating or editing a post.
export type PostInput = {
  postType: PostType;
  summary: string;
  details: string; // HTML from the rich text editor
  folders: string[]; // folder ids
  visibility: Visibility;
  visibleTo: string[]; // user ids
  visibleToInstructors: boolean;
};

// `author` is null if that user's account was deleted.
export type PazzaPost = PostInput & {
  _id: string;
  course: string;
  author: PazzaAuthor | null;
  views: number;
  readBy: string[]; // ids of users who have opened the post
  unresolvedFollowups?: number; // added by the post list route; missing on a just-created post
  instructorAnswered?: boolean; // same: true once an instructor has answered the question
  createdAt: string;
  updatedAt: string;
};

export type PazzaAnswer = {
  _id: string;
  post: string;
  author: PazzaAuthor | null;
  content: string; // HTML
  createdAt: string;
  updatedAt: string;
};

export type PazzaDiscussion = {
  _id: string;
  post: string;
  parent: string | null; // null = top-level discussion
  author: PazzaAuthor | null;
  text: string;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
};

// Numbers for Class at a Glance, counted over the posts the user can see.
export type PazzaStats = {
  totalPosts: number;
  unreadPosts: number;
  unansweredQuestions: number;
  instructorResponses: number;
  studentResponses: number;
  studentsEnrolled: number;
};

type PazzaStore = {
  folders: PazzaFolder[];
  setFolders: (folders: PazzaFolder[]) => void;
  addFolder: (folder: PazzaFolder) => void;
  updateFolder: (folder: PazzaFolder) => void;
  deleteFolder: (folderId: string) => void;

  posts: PazzaPost[];
  setPosts: (posts: PazzaPost[]) => void;
  addPost: (post: PazzaPost) => void;
  updatePost: (post: PazzaPost) => void;
  deletePost: (postId: string) => void;

  // Screen state shared by the folder bar, the post list, and the post screen.
  selectedFolderId: string | null; // null = no folder filter
  setSelectedFolderId: (folderId: string | null) => void;
  search: string;
  setSearch: (search: string) => void;

  // What the right side of Q&A shows: the New Post form, one post,
  // or (when neither) Class at a Glance.
  composing: boolean;
  selectedPostId: string | null;
  openNewPost: () => void;
  openPost: (postId: string) => void;
  showClassAtAGlance: () => void;

  // Clears everything when switching to a different course.
  resetForCourse: () => void;
};

export const usePazzaStore = create<PazzaStore>((set) => ({
  folders: [],
  setFolders: (folders) => set({ folders }),
  addFolder: (folder) =>
    set((state) => ({ folders: [...state.folders, folder] })),
  updateFolder: (folder) =>
    set((state) => ({
      folders: state.folders.map((f) => (f._id === folder._id ? folder : f)),
    })),
  deleteFolder: (folderId) =>
    set((state) => ({
      folders: state.folders.filter((f) => f._id !== folderId),
    })),

  posts: [],
  setPosts: (posts) => set({ posts }),
  // Newest first, matching the order the server returns.
  addPost: (post) => set((state) => ({ posts: [post, ...state.posts] })),
  updatePost: (post) =>
    set((state) => ({
      posts: state.posts.map((p) => (p._id === post._id ? post : p)),
    })),
  deletePost: (postId) =>
    set((state) => ({
      posts: state.posts.filter((p) => p._id !== postId),
    })),

  selectedFolderId: null,
  setSelectedFolderId: (selectedFolderId) => set({ selectedFolderId }),
  search: "",
  setSearch: (search) => set({ search }),

  composing: false,
  selectedPostId: null,
  openNewPost: () => set({ composing: true, selectedPostId: null }),
  openPost: (postId) => set({ composing: false, selectedPostId: postId }),
  showClassAtAGlance: () => set({ composing: false, selectedPostId: null }),

  resetForCourse: () =>
    set({
      folders: [],
      posts: [],
      selectedFolderId: null,
      search: "",
      composing: false,
      selectedPostId: null,
    }),
}));
