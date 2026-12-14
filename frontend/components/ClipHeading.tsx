import { createElement } from "react";

export default function ClipHeading({
  as = "h1",
  lines,
  className,
  delay = 40,
  id,
}: {
  as?: "h1" | "h2";
  lines: string[];
  className?: string;
  delay?: number;
  id?: string;
}) {
  return createElement(
    as,
    { className, id },
    lines.map((line, i) => (
      <span className="clip" key={line}>
        <span style={{ animationDelay: delay + i * 83 + "ms" }}>{line}</span>
      </span>
    )),
  );
}
