import Link from "next/link";
import ClipHeading from "./ClipHeading";

export default function ChainBusy({ href }: { href: string }) {
  return (
    <section className="page">
      <p className="kicker">Sepolia</p>
      <div className="page-head">
        <ClipHeading lines={["Chain data is busy"]} />
      </div>
      <p className="explain">Chain data is busy. Retry in a moment.</p>
      <Link className="button" href={href} prefetch={false}>
        Retry
      </Link>
    </section>
  );
}

export function ChainBusyLine({ href }: { href: string }) {
  return (
    <p className="explain">
      Chain data is busy.{" "}
      <Link href={href} prefetch={false}>
        Retry
      </Link>
    </p>
  );
}
