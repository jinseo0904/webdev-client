"use client";
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState } from "react";
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Connection() {
    const [status, setStatus] = useState({});
    const fetchStatus = async () => {
        const response = await axios.get(`${HTTP_SERVER}/lab6/connection`);
        setStatus(response.data);
    };

    return (
        <div id="wd-connection">
            <h4>MongoDB connection</h4>
            <p>
                Students set <code>DATABASE_CONNECTION_STRING</code> on Express.
                This demo checks the server&apos;s database connection status.
            </p>
            <button type="button"
                className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
                onClick={fetchStatus}>Read connection status</button>
            <pre>{JSON.stringify(status, null, 2)}</pre>
            <hr />
        </div>
    );
}
