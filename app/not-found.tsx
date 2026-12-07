import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p className="lead">
        That page does not exist. <Link href="/">Go back to the home page.</Link>
      </p>
    </>
  );
}
