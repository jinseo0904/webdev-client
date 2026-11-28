"use client";
import { useState } from "react";
import { useTodoStore } from "./todoStore";

export default function TodoBoard() {
    const [newTodoTitle, setNewTodoTitle] = useState("");

    const todos = useTodoStore((state) => state.todos);
    const addTodo = useTodoStore((state) => state.addTodo);
    const toggleTodo = useTodoStore((state) => state.toggleTodo);

    const addTodoTitle = () => {
        if (!newTodoTitle.trim()) return;
        addTodo(newTodoTitle);
        setNewTodoTitle("");
    }
    return (
        <div id="wd-todo-board">
            <h3>Todos</h3>
            <input
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                id="wd-todo-title-new"
            />
            <button
                type="button"
                onClick={addTodoTitle}
            >
                Add
            </button>

            {todos.map((todo) => (
                <li key={todo.id}>
                    <input
                        type="checkbox"
                        checked={todo.done}
                        onChange={() => toggleTodo(todo.id)}
                    />
                    {todo.title}
                </li>
            ))}
        </div>
    );
}