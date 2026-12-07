import axios from "axios";
import type { PazzaAuthor } from "@/app/(kambaz)/store/pazzaStore";

export function htmlToText(html: string) {
  return html
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

export const isBlankHtml = (html: string) =>
  htmlToText(html) === "" && !/<img/i.test(html);

export const authorName = (author: PazzaAuthor | null) =>
  author ? `${author.firstName} ${author.lastName}` : "Deleted user";

export const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

export function errorMessage(err: unknown) {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message ?? err.message;
  }
  return "Something went wrong";
}
