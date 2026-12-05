"use client";
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState, useEffect } from "react";
import axios from "axios";
type Todo = { _id: string; title: string; completed: boolean };

const TODOS_API = `${process.env.NEXT_PUBLIC_HTTP_SERVER}/lab6/todos`;

export default function Todos() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [title, setTitle] = useState("Learn Mongoose");

    const findAllTodos = async () => {
        const response = await axios.get(TODOS_API);
        setTodos(response.data);
    };
    const findCompletedTodos = async () => {
        const response = await axios.get(TODOS_API);
        setTodos(response.data.filter((t: Todo) => t.completed));
    };
    const createTodo = async () => {
        const response = await axios.post(TODOS_API, { title, completed: false });
        setTodos([...todos, response.data]);
    };
    const updateTodo = async (todo: Todo) => {
        const response = await axios.put(`${TODOS_API}/${todo._id}`, todo);
        setTodos(todos.map((t) => (t._id === todo._id ? response.data : t)));
    };
    const deleteTodo = async (todo: Todo) => {
        await axios.delete(`${TODOS_API}/${todo._id}`);
        setTodos(todos.filter((t) => t._id !== todo._id));
    };
    useEffect(() => {
        axios.get(TODOS_API).then((response) => setTodos(response.data));
    }, []);

    return (
        <div id="wd-lab6-todos">
            <h4>Lab 6 todos (Mongoose CRUD)</h4>
            <button type="button" onClick={findAllTodos}
                className="mr-2 mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
                Find all
            </button>
            <button type="button" onClick={findCompletedTodos}
                className="mr-2 mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
                Find completed
            </button>
            <button type="button" onClick={createTodo}
                className="mb-2 rounded bg-green-600 px-3 py-1.5 text-sm text-white">
                Create
            </button>
            <input className="mb-2 block rounded border border-gray-300 p-1"
                value={title} onChange={(e) => setTitle(e.target.value)} />
            <ul>
                {todos.map((todo) => (
                    <li key={todo._id}>
                        <input type="checkbox" checked={todo.completed}
                            onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })} />
                        {todo.title}
                        <button type="button" onClick={() => deleteTodo(todo)}
                            className="ml-2 mb-2 rounded bg-red-600 px-3 py-1.5 text-sm text-white">
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
            <hr />
        </div>
    );
}
