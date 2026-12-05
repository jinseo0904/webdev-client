"use client";

import { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";

// Fetches the courses to list plus the ids of the courses the current user is
// enrolled in (CourseCard uses those to pick Enroll vs Unenroll).
async function fetchDashboard(signedIn: boolean, showAllCourses: boolean) {
  const mine: Course[] = signedIn ? await client.findMyCourses() : [];
  const courses: Course[] = showAllCourses
    ? await client.fetchAllCourses()
    : mine;
  return { courses, enrolledIds: mine.map((c) => c._id) };
}

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const { currentUser } = useAccountContext();

  // Called after add/update/delete/enroll/unenroll to refetch courses.
  const reload = async () => {
    try {
      const data = await fetchDashboard(!!currentUser, showAllCourses);
      setCourses(data.courses);
      setEnrolledIds(data.enrolledIds);
    } catch (e) {
      console.error(e);
      setCourses([]);
      setEnrolledIds([]);
    }
  };

  useEffect(() => {
    let ignore = false;
    fetchDashboard(!!currentUser, showAllCourses)
      .then((data) => {
        if (ignore) return;
        setCourses(data.courses);
        setEnrolledIds(data.enrolledIds);
      })
      .catch((e) => {
        console.error(e);
        if (ignore) return;
        setCourses([]);
        setEnrolledIds([]);
      });
    return () => {
      ignore = true;
    };
  }, [currentUser, showAllCourses, setCourses]);

  const onAddCourse = async () => {
    try {
      await client.createCourse(course);
      await reload();
    } catch (e) {
      console.error(e);
    }
  };

  const onUpdateCourse = async () => {
    try {
      await client.updateCourse(course);
      await reload();
    } catch (e) {
      console.error(e);
    }
  };

  const onDeleteCourse = async (courseId: string) => {
    try {
      await client.deleteCourse(courseId);
      await reload();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="flex items-center justify-between">
        Dashboard
        {currentUser && (
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              onClick={() => setShowAllCourses(!showAllCourses)}
            >
              Enrollments
            </button>
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-enrollments-toggle"
              onClick={() => setShowAllCourses(!showAllCourses)}
            >
              Toggle Enrollments
            </button>
          </div>
        )}
      </h1>
      <hr />
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          onClick={onAddCourse}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          onClick={onUpdateCourse}
        >
          Update
        </button>
      </h5>
      <input
        className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <input
        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number-on-your-own"
      />
      <input
        type="date"
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.startDate}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        id="wd-course-start-date"
      />
      <textarea
        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        rows={3}
        value={course.description}
        onChange={(e) =>
          setCourse({ ...course, description: e.target.value })
        }
        id="wd-course-description"
      />
      <input
        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number"
      />
      <hr />
      <h2 id="wd-dashboard-published">Published Courses ({courses.length})</h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            enrolledIds={enrolledIds}
            onChange={reload}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
