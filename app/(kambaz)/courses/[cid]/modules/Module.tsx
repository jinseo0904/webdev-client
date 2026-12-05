import ModuleControlButtons from "./ModuleControlButtons";
import { useModulesStore, CourseModule } from "@/app/(kambaz)/store/modulesStore";
import Lesson from "./Lesson";
import * as client from "../../client";

export default function Module({
  module
}: {
  module: CourseModule
}) {
  const updateModule = useModulesStore((state) => state.updateModule);

  const onUpdateModule = async (module: CourseModule) => {
    const saved = await client.updateModule(module);
    updateModule(saved);
  };

  return (
    <li className="wd-module mb-5 overflow-hidden border border-neutral-400 p-0 text-xl">
      <div className="wd-title flex items-center justify-between bg-neutral-200 p-3 ps-2">
        <span className="flex-1">{module.editing ? (
          <input
            className="w-1/2 rounded border border-neutral-300 px-2 py-1 text-base"
            defaultValue={module.name}
            onChange={(e) => updateModule({ ...module, name: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onUpdateModule({ ...module, editing: false });
              }
            }}
          />
        ) : (
          module.name
        )}</span>
        {/* Using ModuleControlButtons now */}
        <ModuleControlButtons moduleId={module._id} />
      </div>
      <ul className="wd-lessons m-0 list-none p-0">{module.lessons?.map((lesson) => (
        <Lesson key={lesson._id} title={lesson.name} />
      ))}</ul>
    </li>
  );
}