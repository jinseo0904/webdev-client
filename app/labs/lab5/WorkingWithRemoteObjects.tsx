"use client";
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState } from "react";

export default function WorkingWithRemoteObjects() {
    const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
    const [assignment, setAssignment] = useState({
        id: 1, title: "NodeJS Assignment",
        description: "Create a NodeJS server with ExpressJS",
        due: "2021-10-10", completed: false, score: 0,
    });

    const [module, setModule] = useState({
        id: 1,
        name: "Understanding JS and JSX",
        description: "Understanding JS and JSX objects in detail",
        course: "Intro to NodeJS",
    });

    const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
    const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;
    return (
        <div id="wd-remote-objects">
            <h4>Retrieving Objects</h4>
            <a id="wd-retrieve-assignments"
                className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
                href={`${HTTP_SERVER}/lab5/assignment`}>
                Get Assignment
            </a>

            <h4>Retrieving Properties</h4>
            <a id="wd-retrieve-assignment-title"
                className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
                href={`${HTTP_SERVER}/lab5/assignment/title`}>
                Get Title
            </a>

            <h4>Modifying Properties</h4>
            <a id="wd-update-assignment-title"
                className="rounded bg-yellow-600 px-3 py-1.5 text-sm text-white"
                href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}>
                Update Title
            </a>
            <input id="wd-assignment-title" value={assignment.title}
                onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} />

            <div className="mb-2 flex items-center gap-2">
                <a id="wd-update-assignment-score"
                    className="rounded bg-yellow-600 px-3 py-1.5 text-sm text-white"
                    href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}>
                    Update Score
                </a>
                <input id="wd-assignment-score" type="number" value={assignment.score}
                    onChange={(e) => setAssignment({ ...assignment, score: parseInt(e.target.value) })} />
            </div>
            <div className="mb-2 flex items-center gap-2">
                <a id="wd-update-assignment-completed"
                    className="rounded bg-yellow-600 px-3 py-1.5 text-sm text-white"
                    href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}>
                    Update Completed
                </a>
                <input id="wd-assignment-completed" type="checkbox" checked={assignment.completed}
                    onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} />
            </div>

            <h4>Module (On Your Own)</h4>
            <div className="mb-2 flex items-center gap-2">
                <a id="wd-retrieve-module"
                    className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
                    href={`${HTTP_SERVER}/lab5/module`}>
                    Get Module
                </a>
                <a id="wd-retrieve-module-name"
                    className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
                    href={`${HTTP_SERVER}/lab5/module/name`}>
                    Get Module Name
                </a>
            </div>
            <div className="mb-2 flex items-center gap-2">
                <a id="wd-update-module-name"
                    className="rounded bg-yellow-600 px-3 py-1.5 text-sm text-white"
                    href={`${MODULE_API_URL}/name/${module.name}`}>
                    Update Module Name
                </a>
                <input id="wd-module-name" value={module.name}
                    onChange={(e) => setModule({ ...module, name: e.target.value })} />
            </div>
            <div className="mb-2 flex items-center gap-2">
                <a id="wd-update-module-description"
                    className="rounded bg-yellow-600 px-3 py-1.5 text-sm text-white"
                    href={`${MODULE_API_URL}/description/${module.description}`}>
                    Update Module Description
                </a>
                <input id="wd-module-description" value={module.description}
                    onChange={(e) => setModule({ ...module, description: e.target.value })} />
            </div>
        </div>
    );
}
