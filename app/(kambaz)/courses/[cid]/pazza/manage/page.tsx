"use client";

import { redirect, useParams } from "next/navigation";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import { isInstructor } from "../utils/auth";
import ManageFolders from "./ManageFolders";

export default function ManageClass() {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser } = useAccountContext();

  if (!isInstructor(currentUser)) {
    redirect(`/courses/${cid}/pazza`);
  }

  return (
    <div id="wd-pazza-manage">
      <div className="flex justify-center gap-6 border-b bg-gray-100 px-4 py-1 text-sm">
        <span className="border-b-2 border-(--pazza-blue) font-semibold text-(--pazza-blue)">
          Manage Folders
        </span>
      </div>
      <div className="p-4">
        <ManageFolders />
      </div>
    </div>
  );
}
