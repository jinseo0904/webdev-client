"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePazzaStore, type PostInput, type PostType, type Visibility } from "@/app/(kambaz)/store/pazzaStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import * as coursesClient from "@/app/(kambaz)/courses/client";
import RichTextEditor from "../utils/RichTextEditor";
import { isInstructor } from "../utils/auth";
import { errorMessage, isBlankHtml } from "../utils/text";

type CourseUser = { _id: string; firstName: string; lastName: string; role: string };
type Errors = Partial<Record<"postTo" | "folders" | "summary" | "details", string>>;

export default function PostForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: PostInput;
  submitLabel: (postType: PostType) => string;
  onSubmit: (input: PostInput) => Promise<void>;
  onCancel: () => void;
}) {
  const { cid } = useParams<{ cid: string }>();
  const folders = usePazzaStore((state) => state.folders);
  const { currentUser } = useAccountContext();

  const [postType, setPostType] = useState<PostType>(initial?.postType ?? "QUESTION");
  const [visibility, setVisibility] = useState<Visibility>(initial?.visibility ?? "CLASS");
  const [visibleTo, setVisibleTo] = useState<string[]>(initial?.visibleTo ?? []);
  const [visibleToInstructors, setVisibleToInstructors] = useState(initial?.visibleToInstructors ?? false);
  const [postFolders, setPostFolders] = useState<string[]>(initial?.folders ?? []);
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [details, setDetails] = useState(initial?.details ?? "");

  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [users, setUsers] = useState<CourseUser[]>([]);
  useEffect(() => {
    let ignore = false;
    coursesClient
      .findUsersForCourse(cid)
      .then((data: (CourseUser | null)[]) => {
        if (ignore) return;
        setUsers(
          data
            .filter((u): u is CourseUser => !!u && u._id !== currentUser?._id)
            .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`)),
        );
      })
      .catch(console.error);
    return () => {
      ignore = true;
    };
  }, [cid, currentUser?._id]);

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const validate = (): Errors => {
    const found: Errors = {};
    if (visibility === "INDIVIDUAL" && visibleTo.length === 0 && !visibleToInstructors) {
      found.postTo = "Select Instructors or at least one person";
    }
    if (postFolders.length === 0) found.folders = "Select at least one folder";
    if (!summary.trim()) found.summary = "Summary is required";
    else if (summary.trim().length > 100) found.summary = "Summary must be 100 characters or less";
    if (isBlankHtml(details)) found.details = "Details are required";
    return found;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const individual = visibility === "INDIVIDUAL";
    setSubmitting(true);
    setServerError("");
    try {
      await onSubmit({
        postType,
        summary: summary.trim(),
        details,
        folders: postFolders,
        visibility,
        visibleTo: individual ? visibleTo : [],
        visibleToInstructors: individual ? visibleToInstructors : false,
      });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form id="wd-pazza-post-form" onSubmit={submit} noValidate>
      <Row label="Post Type*">
        <div className="flex flex-wrap gap-6">
          <Radio name="postType" checked={postType === "QUESTION"} onChange={() => setPostType("QUESTION")} label="Question" hint="if you need an answer" />
          <Radio name="postType" checked={postType === "NOTE"} onChange={() => setPostType("NOTE")} label="Note" hint="if you don't need an answer" />
        </div>
      </Row>

      <Row label="Post To*" error={errors.postTo}>
        <div className="flex flex-wrap gap-6">
          <Radio name="visibility" checked={visibility === "CLASS"} onChange={() => setVisibility("CLASS")} label="Entire Class" />
          <Radio name="visibility" checked={visibility === "INDIVIDUAL"} onChange={() => setVisibility("INDIVIDUAL")} label="Individual Student(s) / Instructor(s)" />
        </div>
        {visibility === "INDIVIDUAL" && (
          <fieldset className="mt-2 max-h-48 overflow-y-auto rounded border bg-white p-2 text-sm">
            <legend className="sr-only">Who can see this post</legend>
            <label className="block font-semibold">
              <input type="checkbox" className="me-2" checked={visibleToInstructors} onChange={() => setVisibleToInstructors(!visibleToInstructors)} />
              Instructors
            </label>
            {users.map((user) => (
              <label key={user._id} className="block">
                <input type="checkbox" className="me-2" checked={visibleTo.includes(user._id)} onChange={() => setVisibleTo(toggle(visibleTo, user._id))} />
                {user.firstName} {user.lastName}
                {isInstructor(user) && <span className="ms-1 text-xs text-gray-500">(instructor)</span>}
              </label>
            ))}
          </fieldset>
        )}
      </Row>

      <Row label="Select Folder(s)*" error={errors.folders}>
        <div className="flex flex-wrap gap-1">
          {folders.map((folder) => {
            const selected = postFolders.includes(folder._id);
            return (
              <button
                key={folder._id}
                type="button"
                aria-pressed={selected}
                onClick={() => setPostFolders(toggle(postFolders, folder._id))}
                className={`rounded px-2 py-0.5 text-sm ${
                  selected ? "bg-(--pazza-blue) text-white" : "bg-(--pazza-blue-light) text-(--pazza-blue)"
                }`}
              >
                {folder.name}
              </button>
            );
          })}
        </div>
        {isInstructor(currentUser) && (
          <Link href={`/courses/${cid}/pazza/manage`} className="mt-1 inline-block text-xs text-(--pazza-blue) hover:underline">
            Manage and reorder folders
          </Link>
        )}
      </Row>

      <Row label="Summary*" htmlFor="wd-pazza-summary" error={errors.summary}>
        <input
          id="wd-pazza-summary"
          type="text"
          maxLength={100}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Enter a one line summary, 100 characters or less"
          className="w-full rounded border px-2 py-1"
        />
      </Row>

      <Row label="Details*" error={errors.details}>
        <RichTextEditor value={details} onChange={setDetails} placeholder="Write the details of your post" />
      </Row>

      <div className="flex items-center gap-2 py-3 sm:ps-36">
        <button type="submit" disabled={submitting} className="rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-4 py-1.5 text-white disabled:opacity-60">
          {submitLabel(postType)}
        </button>
        <button type="button" onClick={onCancel} className="rounded border bg-white px-4 py-1.5">
          Cancel
        </button>
        <span className="text-xs text-gray-500">* Required fields</span>
      </div>
      {serverError && <p className="text-sm text-red-600 sm:ps-36">{serverError}</p>}
    </form>
  );
}

function Row({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 border-b py-3 sm:flex-row sm:gap-4">
      <label htmlFor={htmlFor} className="shrink-0 font-semibold sm:w-32 sm:text-right">
        {label}
      </label>
      <div className="min-w-0 flex-1">
        {children}
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}

function Radio({
  name,
  checked,
  onChange,
  label,
  hint,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-2">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1" />
      <span>
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-xs italic text-gray-500">{hint}</span>}
      </span>
    </label>
  );
}
