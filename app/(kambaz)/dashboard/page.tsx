"use client";
import { useAccountContext } from "../account/AccountContext";
import { useState, useEffect } from "react";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import * as client from "../courses/client";
import * as enrollmentsClient from "../enrollments/client";
import { useEnrollmentsStore } from "../store/enrollmentsStore";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  // const addCourse = useCoursesStore((state) => state.addCourse);
  // const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  // const updateCourse = useCoursesStore((state) => state.updateCourse);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const { currentUser } = useAccountContext();
  // const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const [showAllCourses, setShowAllCourses] = useState(false);

  // const visibleCourses = currentUser && !showAllCourses
  //   ? courses.filter((c) =>
  //     enrollments.some(
  //       (enrollment) =>
  //         enrollment.user === currentUser._id && enrollment.course === c._id,
  //     ),
  //   )
  //   : courses;

  async function loadCourses() {
    try {
      setCourses(await (showAllCourses ? client.fetchAllCourses() : client.findMyCourses()));
      setEnrollments(await enrollmentsClient.findMyEnrollments());
    } catch {
      setCourses([]);
      setEnrollments([]);
    }
  }

  useEffect(() => {
    let ignore = false;
    (showAllCourses ? client.fetchAllCourses() : client.findMyCourses())
      .then((data) => { if (!ignore) setCourses(data); })
      .catch(() => { if (!ignore) setCourses([]); });

    enrollmentsClient
      .findMyEnrollments()
      .then((data) => { if (!ignore) setEnrollments(data); })
      .catch(() => { if (!ignore) setEnrollments([]); });
    return () => { ignore = true; };
  }, [currentUser, showAllCourses, setCourses, setEnrollments]);

  async function addCourse() {
    try {
      await client.createCourse(course);
      await loadCourses();
    } catch (e) {
      console.error(e);
    }
  }
  async function updateCourse() {
    try {
      await client.updateCourse(course);
      await loadCourses();
    } catch (e) {
      console.error(e);
    }
  }
  async function deleteCourse(courseId: string) {
    try {
      await client.deleteCourse(courseId);
      await loadCourses();
    } catch (e) {
      console.error(e);
    }
  }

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
          onClick={addCourse}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          onClick={updateCourse}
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
            onEdit={() => setCourse(c)}
            onDelete={() => deleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}