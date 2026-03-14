"use client";

export function UnitToggle({
  value,
  onChange,
}: {
  value: "px" | "%";
  onChange: (v: "px" | "%") => void;
}) {
  return (
    <div className="rte-unit-toggle">
      <button
        type="button"
        className={value === "px" ? "active" : ""}
        onMouseDown={(e) => {
          e.preventDefault();
          onChange("px");
        }}
      >
        px
      </button>
      <button
        type="button"
        className={value === "%" ? "active" : ""}
        onMouseDown={(e) => {
          e.preventDefault();
          onChange("%");
        }}
      >
        %
      </button>
    </div>
  );
}
