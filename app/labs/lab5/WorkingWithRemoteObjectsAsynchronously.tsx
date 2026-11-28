"use client";
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState, useEffect } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsynchronously() {
    const [assignment, setAssignment] = useState({
        id: 1, title: "",
        description: "",
        due: "2026-01-01", completed: false, score: 0,
    });
    const fetchAssignment = async () => {
        setAssignment(await client.fetchAssignment());
    };
    const updateTitle = async () => {
        setAssignment(await client.updateTitle(assignment.title));
    };
    useEffect(() => { fetchAssignment(); }, []);

    return (
        <div id="wd-asynchronous-objects">
            <h4>Working with Objects Asynchronously</h4>

            <h4>Assignment</h4>
            <input className="mb-2 block w-full rounded border border-gray-300 p-2"
                value={assignment.title}
                onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} />
            <textarea className="mb-2 block w-full rounded border border-gray-300 p-2"
                value={assignment.description}
                onChange={(e) => setAssignment({ ...assignment, description: e.target.value })} />
            <input type="date" className="mb-2 block rounded border border-gray-300 p-2"
                value={assignment.due}
                onChange={(e) => setAssignment({ ...assignment, due: e.target.value })} />
            <div className="mb-2">
                <input type="checkbox" id="wd-assignment-completed"
                    checked={assignment.completed}
                    onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} />
                <label htmlFor="wd-assignment-completed"> Completed</label>
            </div>
            <button type="button" onClick={updateTitle}
                className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
                Update Title
            </button>
            <pre>{JSON.stringify(assignment, null, 2)}</pre>
        </div>
    );
}
