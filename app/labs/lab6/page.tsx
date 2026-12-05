import Connection from "./Connection";
import Todos from "./Todos";


const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <Connection />
      <Todos />
    </div>
  );
}
