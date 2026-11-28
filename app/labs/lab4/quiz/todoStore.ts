import { create } from "zustand";
//Each todo is an object with id (a number), title (a string) and done (a boolean)
export type Todo = {
  id: number;
  title: string;
  done: boolean;
}

// need a TodoStore with addTodo(title) function
// toggleTodo(id) that flips done for the matching todo only.
type TodoStore = {
  todos: Todo[];
  addTodo: (title: string) => void;
  toggleTodo: (id: number) => void;
};

//The store holds an array in a property called todos that is initially empty
//ref: (studentName) => set((state) => ({ studentNames: [...state.studentNames, studentName] }))
export const useTodoStore = create<TodoStore>((set) => ({
  todos: [],
  addTodo: (title) => set((state) => ({
  todos: [...state.todos, { id: Date.now(), title, done: false }]
})),
  toggleTodo: (id) => set((state) => ({
    todos: state.todos.map((t) => (t.id === id ? {...t, done: !t.done} : t)),
  }
  )),
}));