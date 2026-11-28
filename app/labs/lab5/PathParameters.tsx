"use client";
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState } from "react";

export default function PathParameters() {
    const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
    const [a, setA] = useState("34");
    const [b, setB] = useState("23");
    return (
        <div id="wd-path-parameters">
            <h2>Path Parameters</h2>
            <div className="mb-2 flex gap-2">
                <input
                    id="wd-path-parameter-a"
                    type="number"
                    value={a}
                    onChange={(e) => setA(e.target.value)}
                    className="rounded border border-gray-300 px-3 py-2"
                />
                <input
                    id="wd-path-parameter-b"
                    type="number"
                    value={b}
                    onChange={(e) => setB(e.target.value)}
                    className="rounded border border-gray-300 px-3 py-2"
                />
            </div>
            <a
                id="wd-path-parameter-add"
                href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}
                className="inline-block rounded bg-blue-600 px-4 py-2 text-white no-underline"
            >
                Add {a} + {b}
            </a>
            <a
                id="wd-path-parameter-subtract"
                href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}
                className="inline-block rounded bg-red-600 mx-2 px-4 py-2 text-white no-underline"
            >
                Subtract {a} - {b}
            </a>

            <a
                id="wd-path-parameter-multiply"
                href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}
                className="inline-block rounded bg-green-600 mx-2 px-4 py-2 text-white no-underline"
            >
                Multiply {a} X {b}
            </a>

            <a
                id="wd-path-parameter-divide"
                href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}
                className="inline-block rounded bg-yellow-600 mx-2 px-4 py-2 text-white no-underline"
            >
                Divide {a} / {b}
            </a>
        </div>
    );
}
