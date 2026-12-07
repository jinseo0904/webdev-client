"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaCircleCheck, FaCircleExclamation } from "react-icons/fa6";
import type { PazzaStats } from "@/app/(kambaz)/store/pazzaStore";
import * as client from "../client";
import { plural } from "../utils/text";

export default function ClassAtAGlance() {
  const { cid } = useParams<{ cid: string }>();
  const [stats, setStats] = useState<PazzaStats | null>(null);

  useEffect(() => {
    let ignore = false;
    client
      .findStatsForCourse(cid)
      .then((data) => {
        if (!ignore) setStats(data);
      })
      .catch(console.error);
    return () => {
      ignore = true;
    };
  }, [cid]);

  return (
    <div id="wd-pazza-class-at-a-glance" className="rounded border bg-white p-4">
      <h3 className="text-xl font-semibold text-gray-700">Class at a Glance</h3>
      {!stats ? (
        <p className="mt-3 text-sm text-gray-500">Loading…</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-10">
          <ul className="space-y-2">
            <Status
              ok={stats.unreadPosts === 0}
              text={stats.unreadPosts === 0 ? "no unread posts" : plural(stats.unreadPosts, "unread post")}
            />
            <Status
              ok={stats.unansweredQuestions === 0}
              text={
                stats.unansweredQuestions === 0
                  ? "no unanswered questions"
                  : plural(stats.unansweredQuestions, "unanswered question")
              }
            />
          </ul>
          <table className="text-sm">
            <tbody>
              <Row value={stats.totalPosts} label="total posts" />
              <Row value={stats.instructorResponses} label="instructors' responses" />
              <Row value={stats.studentResponses} label="students' responses" />
              <Row value={stats.studentsEnrolled} label="students enrolled" />
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Status({ ok, text }: { ok: boolean; text: string }) {
  return (
    <li className="flex items-center gap-2 font-semibold">
      {ok ? (
        <FaCircleCheck className="text-green-600" />
      ) : (
        <FaCircleExclamation className="text-amber-500" />
      )}
      {text}
    </li>
  );
}

function Row({ value, label }: { value: number; label: string }) {
  return (
    <tr>
      <td className="pe-3 text-right font-bold">{value}</td>
      <td className="text-gray-700">{label}</td>
    </tr>
  );
}
