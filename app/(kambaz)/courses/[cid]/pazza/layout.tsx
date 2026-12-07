"use client";

import { ReactNode, useEffect } from "react";
import { useParams } from "next/navigation";
import PazzaNavigation from "./navigation/PazzaNavigation";
import { usePazzaStore } from "@/app/(kambaz)/store/pazzaStore";
import * as client from "./client";
import "./pazza.css";

export default function PazzaLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { cid } = useParams<{ cid: string }>();
  const resetForCourse = usePazzaStore((state) => state.resetForCourse);
  const setFolders = usePazzaStore((state) => state.setFolders);

  useEffect(() => {
    resetForCourse();
    let ignore = false;
    client
      .findFoldersForCourse(cid)
      .then((folders) => {
        if (!ignore) setFolders(folders);
      })
      .catch((err) => console.error("Failed to load Pazza folders", err));
    return () => {
      ignore = true;
    };
  }, [cid, resetForCourse, setFolders]);

  return (
    <div id="wd-pazza">
      <PazzaNavigation />
      {children}
    </div>
  );
}
