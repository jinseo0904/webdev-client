"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaCircleUser } from "react-icons/fa6";
import { useParams, useSelectedLayoutSegment } from "next/navigation";
import { useCoursesStore, type Course } from "@/app/(kambaz)/store/coursesStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import * as coursesClient from "@/app/(kambaz)/courses/client";
import { isInstructor } from "../utils/auth";

export default function PazzaNavigation() {
  const { cid } = useParams<{ cid: string }>();
  const segment = useSelectedLayoutSegment();
  const { currentUser } = useAccountContext();

  const storedCourse = useCoursesStore((state) =>
    state.courses.find((c) => c._id === cid),
  );
  const [fetchedCourse, setFetchedCourse] = useState<Course | null>(null);
  useEffect(() => {
    if (storedCourse) return;
    coursesClient
      .findCourseById(cid)
      .then(setFetchedCourse)
      .catch(() => setFetchedCourse(null));
  }, [cid, storedCourse]);
  const course = storedCourse ?? fetchedCourse;

  const tabs = [
    { label: "Q & A", href: `/courses/${cid}/pazza`, active: segment === null, show: true },
    {
      label: "Manage Class",
      href: `/courses/${cid}/pazza/manage`,
      active: segment === "manage",
      show: isInstructor(currentUser),
    },
  ];

  return (
    <nav
      id="wd-pazza-navigation"
      className="sticky top-0 z-20 grid h-11 grid-cols-[1fr_auto_1fr] items-center gap-6 bg-(--pazza-blue) px-4 text-white"
    >
      <div className="flex items-center gap-6">
        <span id="wd-pazza-logo" className="text-xl font-bold lowercase">
          pazza
        </span>
        <span id="wd-pazza-course" className="font-semibold">
          {course?.number ?? course?.name}
        </span>
      </div>
      <div className="flex gap-6 justify-center">
        {tabs
          .filter((tab) => tab.show)
          .map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={
                tab.active
                  ? "font-bold underline underline-offset-4"
                  : "hover:underline underline-offset-4"
              }
            >
              {tab.label}
            </Link>
          ))}
      </div>
      <div className="flex justify-end">
        {currentUser && (
          <span
            id="wd-pazza-user"
            className="flex items-center gap-2 rounded-full bg-(--pazza-blue-darker) py-1 pl-3 pr-1 text-sm"
          >
            {currentUser.firstName} {currentUser.lastName}
            <FaCircleUser className="text-2xl" />
          </span>
        )}
      </div>
    </nav>
  );
}
