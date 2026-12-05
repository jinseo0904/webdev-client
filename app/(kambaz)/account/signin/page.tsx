"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as enrollmentsClient from "../../enrollments/client";
import { useEnrollmentsStore } from "../../store/enrollmentsStore";
import * as client from "../client";

export default function Signin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);

  // const signin = () => {
  //   const user = db.users.find(
  //     (u) =>
  //       u.username === credentials.username &&
  //       u.password === credentials.password,
  //   );
  //   if (!user) return;
  //   setCurrentUser(user);
  //   router.push("/dashboard");
  // };

  const signin = async () => {
    const user = await client.signin(credentials);
    if (!user) return;
    setCurrentUser(user);
    setEnrollments(await enrollmentsClient.findMyEnrollments());
    router.push("/dashboard");
  };

  return (
    <div id="wd-signin-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign in</h1>
      <input
        placeholder="username"
        id="wd-username"
        value={credentials.username}
        onChange={(e) =>
          setCredentials({ ...credentials, username: e.target.value })
        }
        className="wd-username mb-2 w-full rounded border px-3 py-2"
      />
      <input
        placeholder="password"
        type="password"
        id="wd-password"
        value={credentials.password}
        onChange={(e) =>
          setCredentials({ ...credentials, password: e.target.value })
        }
        className="wd-password mb-2 w-full rounded border px-3 py-2"
      />
      <label htmlFor="wd-ai-signin-note" className="mb-1 block">
        Sample note
      </label>
      <input
        id="wd-ai-signin-note"
        placeholder="sample note"
        className="mb-2 w-full rounded border px-3 py-2"
      />
      <button
        type="button"
        onClick={signin}
        id="wd-signin-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign in
      </button>
      <Link id="wd-signup-link" href="/account/signup">
        Sign up
      </Link>
    </div>
  );
}