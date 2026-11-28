"use client";
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState } from "react";

export default function QueryParameters() {
    const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
    const [a, setA] = useState("34");
    const [b, setB] = useState("23");
    return (
        <div id="wd-query-parameters">
            <h2>Query Parameters</h2>
            <div className="mb-2 flex gap-2">
                <input
                    id="wd-query-parameter-a"
                    type="number"
                    value={a}
                    onChange={(e) => setA(e.target.value)}
                    className="rounded border border-gray-300 px-3 py-2"
                />
                <input
                    id="wd-query-parameter-b"
                    type="number"
                    value={b}
                    onChange={(e) => setB(e.target.value)}
                    className="rounded border border-gray-300 px-3 py-2"
                />
            </div>
            <a id="wd-query-parameter-add"
                href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}
                className="inline-block rounded bg-blue-600 px-4 py-2 text-white no-underline">
                Add {a} + {b}
            </a>
            <a id="wd-query-parameter-subtract"
                href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}
                className="inline-block rounded bg-red-600 mx-2 px-4 py-2 text-white no-underline"
                >
                Subtract {a} - {b}
            </a>
            <a id="wd-query-parameter-multiply"
                href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}
                className="inline-block rounded bg-green-600 mx-2 px-4 py-2 text-white no-underline"
                >
                Multiply {a} X {b}
            </a><a id="wd-query-parameter-divide"
                href={`${HTTP_SERVER}/lab5/calculator?operation=divide&a=${a}&b=${b}`}
                className="inline-block rounded bg-yellow-600 mx-2 px-4 py-2 text-white no-underline"
                >
                Divide {a} / {b}
            </a>

        </div>
    );
}
