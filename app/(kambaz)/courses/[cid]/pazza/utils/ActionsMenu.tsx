"use client";

import Dropdown from "./Dropdown";

export default function ActionsMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Dropdown
      button="Actions ▾"
      buttonClassName="rounded border bg-white px-2 py-0.5 text-xs text-(--pazza-blue) hover:bg-gray-50"
      items={[
        { label: "Edit", onSelect: onEdit },
        { label: "Delete", onSelect: onDelete, danger: true },
      ]}
    />
  );
}
