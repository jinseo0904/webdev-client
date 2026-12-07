import axios from "axios";
import type {
  PazzaAnswer,
  PazzaDiscussion,
  PazzaFolder,
  PazzaPost,
  PazzaStats,
  PostInput,
} from "@/app/(kambaz)/store/pazzaStore";

const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const PAZZA_API = `${HTTP_SERVER}/api/pazza`;

export const findFoldersForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<PazzaFolder[]>(
    `${COURSES_API}/${courseId}/pazza/folders`,
  );
  return data;
};

export const createFolder = async (courseId: string, name: string) => {
  const { data } = await axiosWithCredentials.post<PazzaFolder>(
    `${COURSES_API}/${courseId}/pazza/folders`,
    { name },
  );
  return data;
};

export const renameFolder = async (folderId: string, name: string) => {
  const { data } = await axiosWithCredentials.put(
    `${PAZZA_API}/folders/${folderId}`,
    { name },
  );
  return data;
};

export const deleteFolder = async (folderId: string) => {
  const { data } = await axiosWithCredentials.delete(
    `${PAZZA_API}/folders/${folderId}`,
  );
  return data;
};

export const findPostsForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<PazzaPost[]>(
    `${COURSES_API}/${courseId}/pazza/posts`,
  );
  return data;
};

export const createPost = async (courseId: string, post: PostInput) => {
  const { data } = await axiosWithCredentials.post<PazzaPost>(
    `${COURSES_API}/${courseId}/pazza/posts`,
    post,
  );
  return data;
};

export const updatePost = async (postId: string, updates: Partial<PostInput>) => {
  const { data } = await axiosWithCredentials.put(
    `${PAZZA_API}/posts/${postId}`,
    updates,
  );
  return data;
};

export const deletePost = async (postId: string) => {
  const { data } = await axiosWithCredentials.delete(
    `${PAZZA_API}/posts/${postId}`,
  );
  return data;
};

export const viewPost = async (postId: string) => {
  await axiosWithCredentials.post(`${PAZZA_API}/posts/${postId}/view`);
};

export const findStatsForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<PazzaStats>(
    `${COURSES_API}/${courseId}/pazza/stats`,
  );
  return data;
};

export const findAnswersForPost = async (postId: string) => {
  const { data } = await axiosWithCredentials.get<PazzaAnswer[]>(
    `${PAZZA_API}/posts/${postId}/answers`,
  );
  return data;
};

export const createAnswer = async (postId: string, content: string) => {
  const { data } = await axiosWithCredentials.post<PazzaAnswer>(
    `${PAZZA_API}/posts/${postId}/answers`,
    { content },
  );
  return data;
};

export const updateAnswer = async (answerId: string, content: string) => {
  const { data } = await axiosWithCredentials.put(
    `${PAZZA_API}/answers/${answerId}`,
    { content },
  );
  return data;
};

export const deleteAnswer = async (answerId: string) => {
  const { data } = await axiosWithCredentials.delete(
    `${PAZZA_API}/answers/${answerId}`,
  );
  return data;
};

export const findDiscussionsForPost = async (postId: string) => {
  const { data } = await axiosWithCredentials.get<PazzaDiscussion[]>(
    `${PAZZA_API}/posts/${postId}/discussions`,
  );
  return data;
};

export const createDiscussion = async (
  postId: string,
  text: string,
  parent: string | null = null,
) => {
  const { data } = await axiosWithCredentials.post<PazzaDiscussion>(
    `${PAZZA_API}/posts/${postId}/discussions`,
    { text, parent },
  );
  return data;
};

export const updateDiscussion = async (discussionId: string, text: string) => {
  const { data } = await axiosWithCredentials.put(
    `${PAZZA_API}/discussions/${discussionId}`,
    { text },
  );
  return data;
};

export const setDiscussionResolved = async (
  discussionId: string,
  resolved: boolean,
) => {
  const { data } = await axiosWithCredentials.put(
    `${PAZZA_API}/discussions/${discussionId}/resolved`,
    { resolved },
  );
  return data;
};

export const deleteDiscussion = async (discussionId: string) => {
  const { data } = await axiosWithCredentials.delete(
    `${PAZZA_API}/discussions/${discussionId}`,
  );
  return data;
};
