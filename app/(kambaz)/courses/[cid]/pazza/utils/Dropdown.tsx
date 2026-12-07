"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

type DropdownItem = {
  label: string;
  onSelect: () => void;
  danger?: boolean;
};

export default function Dropdown({
  button,
  buttonClassName,
  items,
}: {
  button: ReactNode;
  buttonClassName: string;
  items: DropdownItem[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeIfOutside = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeIfOutside);
    return () => document.removeEventListener("mousedown", closeIfOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        className={buttonClassName}
        onClick={() => setOpen(!open)}
      >
        {button}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 min-w-28 rounded border bg-white py-1 text-sm shadow">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`block w-full whitespace-nowrap px-3 py-1 text-left hover:bg-gray-100 ${
                item.danger ? "text-red-600" : "text-gray-800"
              }`}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
