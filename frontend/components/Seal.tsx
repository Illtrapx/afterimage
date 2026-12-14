export default function Seal({
  kicker,
  cipher,
  lifted = false,
  stamp,
  foot,
  className = "",
  children,
}: {
  kicker: string;
  cipher: string;
  lifted?: boolean;
  stamp?: string;
  foot?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <figure className={"seal" + (lifted ? " is-open" : "") + (className ? " " + className : "")}>
      <figcaption>{kicker}</figcaption>
      <div className="seal-sheet">
        <p className="cipher" aria-hidden="true">
          {cipher}
        </p>
        <span className={lifted ? "bar lifted" : "bar"} aria-hidden="true" />
        {children}
        {stamp ? <p className="stamp">{stamp}</p> : null}
      </div>
      {foot ? <p className="seal-foot">{foot}</p> : null}
    </figure>
  );
}
