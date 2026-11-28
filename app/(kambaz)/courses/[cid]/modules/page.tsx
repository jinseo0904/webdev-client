"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import Module from "./Module";
import ModulesControls from "./ModulesControls";
import { useModulesStore } from "@/app/(kambaz)/store/modulesStore";
import * as client from "../../client";

export default function Modules() {
  const { cid } = useParams<{ cid: string }>();
  const modules = useModulesStore((state) => state.modules);
  const setModules = useModulesStore((state) => state.setModules);

  useEffect(() => {
    let ignore = false;
    setModules([]);
    client
      .findModulesForCourse(cid)
      .then((data) => { if (!ignore) setModules(data); })
      .catch(() => { if (!ignore) setModules([]); });
    return () => { ignore = true; };
  }, [cid, setModules]);

  return (
    <div>
      <ModulesControls />
      <ul id="wd-modules">
        {modules.map((module) => (
          <Module key={module._id} module={module} />
        ))}
      </ul>
    </div>
  );
}
