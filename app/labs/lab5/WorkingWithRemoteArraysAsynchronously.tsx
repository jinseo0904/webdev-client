"use client";
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState, useEffect } from "react";
import * as client from "./client";
import { FaTrash } from "react-icons/fa6";
import { FaPlusCircle, FaPencilAlt } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";


export default function WorkingWithRemoteArraysAsynchronously() {
    const [todos, setTodos] = useState([]);
    const fetchTodos = async () => {
        setTodos(await client.fetchTodos());
    };
    const removeTodo = async (todo) => {
        setTodos(await client.removeTodo(todo));
    };
    const createNewTodo = async () => {
        setTodos(await client.createNewTodo());
    };

    const [errorMessage, setErrorMessage] = useState(null);
    const deleteTodo = async (todo) => {
        try {
            await client.deleteTodo(todo);
            setTodos(todos.filter((t) => t.id !== todo.id));
        } catch (error) {
            setErrorMessage(error.response.data.message);
        }
    };

    useEffect(() => { fetchTodos(); }, []);

    const postNewTodo = async () => {
        const newTodo = await client.postNewTodo({
            title: "New Posted Todo",
            completed: false,
        });
        setTodos([...todos, newTodo]);
    };

    const editTodo = (todo) => {
        setTodos(todos.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)));
    };
    const updateTodo = async (todo) => {
        try {
            await client.updateTodo(todo);
            setTodos(todos.map((t) => (t.id === todo.id ? todo : t)));
        } catch (error) {
            setErrorMessage(error.response.data.message);
        }
    };

    return (
        <div id="wd-asynchronous-arrays">
            <h2>Working with Arrays Asynchronously</h2>
            <h4>Create New TODO</h4>
            <FaPlusCircle onClick={createNewTodo} id="wd-create-todo"
                className="cursor-pointer text-green-600" />
            <h4>Post New TODO</h4>
            <FaPlusCircle onClick={postNewTodo} id="wd-post-todo"
                className="cursor-pointer text-blue-600" />
            {errorMessage && (
                <p id="wd-todo-error-message" className="rounded bg-red-100 px-3 py-2 text-red-800">
                    {errorMessage}
                </p>
            )}
            {todos.map((todo) => (
                <li key={todo.id}>
                    <input type="checkbox" checked={todo.completed}
                        onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })} />
                    {todo.editing ? <input value={todo.title}
                        onChange={(e) => setTodos(todos.map((t) =>
                            t.id === todo.id ? { ...t, title: e.target.value } : t))}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") updateTodo({ ...todo, editing: false });
                        }} /> : <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>}
                    <FaPencilAlt onClick={() => editTodo(todo)} className="cursor-pointer text-blue-600" />
                    <FaTrash onClick={() => removeTodo(todo)} id="wd-remove-todo"
                        className="cursor-pointer text-red-600" />
                    <TiDelete onClick={() => deleteTodo(todo)} id="wd-delete-todo"
                        className="cursor-pointer text-2xl text-red-600" />
                </li>
            ))}
        </div>
    );
}
