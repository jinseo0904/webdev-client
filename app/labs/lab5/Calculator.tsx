"use client";

import * as client from "./client";
import { useState, useEffect } from "react";

export default function Calculator() {
    const [a, setA] = useState("");
    const [b, setB] = useState("");
    const [operation, setOperation] = useState("add");
    const [output, setOutput] = useState<{ message?: string }>({});

    const calculate = async () => {
        try {
            setOutput(await client.fetchOutput(a, b, operation));
        } catch (e) {
            setOutput({ message: (e as Error).message });
        }
    };
    return (
        <div id="wd-calculator-route">
            <h4>Calculator (Next.js Web API)</h4>
            <div>
                A: <input placeholder={"A"} value={a}
                onChange={(e) => setA(e.target.value)}></input>
            </div>
            <div>
                B: <input placeholder={"B"} value={b}
                onChange={(e) => setB(e.target.value)}></input>
            </div>
            <div>
                Operation: <select value={operation}
                onChange={(e) => setOperation(e.target.value)}>
                    <option value="add">+</option>
                    <option value="subtract">-</option>
                    <option value="multiply">×</option>
                    <option value="divide">÷</option>
                </select>
            </div>
            <button type="button" disabled={!a || !b}
                className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                onClick={calculate}>
                Calculate
            </button>
            <hr></hr>
            <pre>{JSON.stringify(output, null, 2)}</pre>
        </div >
    );
}