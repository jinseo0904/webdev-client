"use client";

import { useEffect, useState } from "react";
import { usePazzaStore, type PazzaAnswer } from "@/app/(kambaz)/store/pazzaStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import * as client from "../client";
import RichTextEditor from "../utils/RichTextEditor";
import SafeHtml from "../utils/SafeHtml";
import ActionsMenu from "../utils/ActionsMenu";
import { canModify, isInstructor } from "../utils/auth";
import { authorName, errorMessage, isBlankHtml } from "../utils/text";
import { formatTimestamp } from "../utils/dates";

export default function Answers({ postId }: { postId: string }) {
  const { currentUser } = useAccountContext();
  const [answers, setAnswers] = useState<PazzaAnswer[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let ignore = false;
    client
      .findAnswersForPost(postId)
      .then((data) => {
        if (ignore) return;
        setAnswers(data);
        setLoaded(true);
      })
      .catch(console.error);
    return () => {
      ignore = true;
    };
  }, [postId]);

  const studentAnswers = answers.filter((a) => !isInstructor(a.author));
  const instructorAnswers = answers.filter((a) => isInstructor(a.author));
  const iAmInstructor = isInstructor(currentUser);

  const post = usePazzaStore((state) => state.posts.find((p) => p._id === postId));
  const updatePost = usePazzaStore((state) => state.updatePost);
  const instructorAnswered = instructorAnswers.length > 0;
  useEffect(() => {
    if (loaded && post && !!post.instructorAnswered !== instructorAnswered) {
      updatePost({ ...post, instructorAnswered });
    }
  }, [loaded, post, instructorAnswered, updatePost]);

  const add = async (content: string) => {
    const answer = await client.createAnswer(postId, content);
    setAnswers((prev) => [...prev, answer]);
  };
  const save = async (answer: PazzaAnswer, content: string) => {
    await client.updateAnswer(answer._id, content);
    const updatedAt = new Date().toISOString();
    setAnswers((prev) => prev.map((a) => (a._id === answer._id ? { ...a, content, updatedAt } : a)));
  };
  const remove = async (answer: PazzaAnswer) => {
    if (!window.confirm("Delete this answer?")) return;
    try {
      await client.deleteAnswer(answer._id);
      setAnswers((prev) => prev.filter((a) => a._id !== answer._id));
    } catch (err) {
      window.alert(errorMessage(err));
    }
  };

  const sectionProps = {
    canEdit: (answer: PazzaAnswer) => canModify(answer.author?._id, currentUser),
    onAdd: add,
    onSave: save,
    onRemove: remove,
  };

  return (
    <>
      <AnswerSection
        kind="student"
        answers={studentAnswers}
        loaded={loaded}
        canAnswer={loaded && !iAmInstructor && studentAnswers.length === 0}
        {...sectionProps}
      />
      {(iAmInstructor || instructorAnswers.length > 0) && (
        <AnswerSection
          kind="instructor"
          answers={instructorAnswers}
          loaded={loaded}
          canAnswer={loaded && iAmInstructor && instructorAnswers.length === 0}
          {...sectionProps}
        />
      )}
    </>
  );
}

const SECTIONS = {
  student: {
    id: "wd-pazza-student-answers",
    letter: "S",
    label: "Student's Answers",
    blurb: "Where students collectively construct a single answer",
    icon: "bg-(--pazza-student)",
    background: "bg-(--pazza-student-bg)",
  },
  instructor: {
    id: "wd-pazza-instructor-answers",
    letter: "i",
    label: "Instructor's Answers",
    blurb: "Where instructors collectively construct a single answer",
    icon: "bg-(--pazza-instructor)",
    background: "bg-(--pazza-instructor-bg)",
  },
};

function AnswerSection({
  kind,
  answers,
  loaded,
  canAnswer,
  canEdit,
  onAdd,
  onSave,
  onRemove,
}: {
  kind: keyof typeof SECTIONS;
  answers: PazzaAnswer[];
  loaded: boolean;
  canAnswer: boolean;
  canEdit: (answer: PazzaAnswer) => boolean;
  onAdd: (content: string) => Promise<void>;
  onSave: (answer: PazzaAnswer, content: string) => Promise<void>;
  onRemove: (answer: PazzaAnswer) => void;
}) {
  const section = SECTIONS[kind];
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const closeEditor = () => {
    setComposing(false);
    setDraft("");
    setError("");
  };
  const submit = async () => {
    if (isBlankHtml(draft)) {
      setError("An answer cannot be empty");
      return;
    }
    try {
      await onAdd(draft);
      closeEditor();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <section id={section.id} className={`flex gap-3 rounded border border-gray-200 p-4 ${section.background}`}>
      <span
        aria-hidden="true"
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded text-lg font-semibold text-white ${section.icon}`}
      >
        {section.letter}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-bold leading-7 text-gray-800">{section.label}</h3>
        {answers.length === 0 && <p className="text-sm text-gray-500">{section.blurb}</p>}

        <div className="divide-y divide-gray-200">
          {answers.map((answer) => (
            <AnswerItem
              key={answer._id}
              answer={answer}
              canEdit={canEdit(answer)}
              onSave={(content) => onSave(answer, content)}
              onRemove={() => onRemove(answer)}
            />
          ))}
        </div>

        {loaded && answers.length === 0 && !canAnswer && (
          <p className="mt-2 text-sm italic text-gray-400">No answer yet.</p>
        )}
        {canAnswer &&
          (composing ? (
            <div className="mt-3">
              <RichTextEditor value={draft} onChange={setDraft} placeholder="Compose an answer" />
              {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={submit} className="rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-4 py-1 text-white">
                  Submit
                </button>
                <button type="button" onClick={closeEditor} className="rounded border border-gray-300 bg-white px-4 py-1 hover:bg-gray-50">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setComposing(true)}
              className="mt-3 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-left text-gray-400 hover:border-gray-400"
            >
              Click to start off the wiki answer
            </button>
          ))}
      </div>
    </section>
  );
}

function AnswerItem({
  answer,
  canEdit,
  onSave,
  onRemove,
}: {
  answer: PazzaAnswer;
  canEdit: boolean;
  onSave: (content: string) => Promise<void>;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(answer.content);
  const [error, setError] = useState("");
  const edited = answer.updatedAt !== answer.createdAt;

  const startEditing = () => {
    setDraft(answer.content);
    setError("");
    setEditing(true);
  };
  const save = async () => {
    if (isBlankHtml(draft)) {
      setError("An answer cannot be empty");
      return;
    }
    try {
      await onSave(draft);
      setEditing(false);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="py-1">
      <div className="flex items-center gap-2">
        <p className="text-sm text-gray-500">
          Posted {formatTimestamp(answer.createdAt)} by {authorName(answer.author)}
          {edited && ` · Updated ${formatTimestamp(answer.updatedAt)}`}
        </p>
        {canEdit && !editing && (
          <div className="ml-auto">
            <ActionsMenu onEdit={startEditing} onDelete={onRemove} />
          </div>
        )}
      </div>
      {editing ? (
        <div className="mt-3">
          <RichTextEditor value={draft} onChange={setDraft} />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={save} className="rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-3 py-1 text-white">
              Save
            </button>
            <button type="button" onClick={() => setEditing(false)} className="rounded border border-gray-300 bg-white px-3 py-1 hover:bg-gray-50">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <SafeHtml html={answer.content} className="mt-3" />
          {canEdit && (
            <button type="button" onClick={startEditing} className="mt-3 rounded bg-(--pazza-blue) enabled:hover:bg-(--pazza-blue-dark) px-3 py-0.5 text-sm text-white">
              Edit
            </button>
          )}
        </>
      )}
    </div>
  );
}
