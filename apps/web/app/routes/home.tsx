import { appConfig } from "@paperaid/app-config";
import { loadGuides } from "@paperaid/content";
import { Link } from "react-router";

import type { Route } from "./+types/home";

export async function loader() {
  return { guides: loadGuides() };
}

export function meta() {
  return [
    { title: appConfig.displayName },
    {
      name: "description",
      content: "Clear, calm, step-by-step guides for German bureaucracy.",
    },
  ];
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { guides } = loaderData;

  return (
    <main className="container mx-auto max-w-2xl p-4 pt-16">
      <h1 className="text-4xl font-semibold">{appConfig.displayName}</h1>
      <p className="mt-2 text-lg text-foreground-body">
        German bureaucracy, explained calmly: step-by-step guides for
        immigrants, starting with Berlin.
      </p>
      <p className="mt-4 text-sm text-foreground-caption">
        Not legal advice. Every guide links to its official source and shows
        when it was last checked.
      </p>

      <h2 className="mt-10 text-xl font-semibold">Guides</h2>
      {guides.length === 0 ? (
        <p className="mt-2 text-foreground-body">More guides are on the way.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <Link
                to={`/guides/${guide.slug}`}
                className="block rounded-lg border border-border p-4 hover:border-border-strong"
              >
                <p className="font-medium">{guide.title.en}</p>
                <p className="mt-1 text-sm text-foreground-body">
                  {guide.summary.en}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-16 border-t border-border pt-4 text-sm text-foreground-caption">
        Work in progress &middot;{" "}
        <a
          href="https://github.com/kaydo1506/paperaid"
          className="underline"
          target="_blank"
          rel="noreferrer"
        >
          Source on GitHub
        </a>
      </footer>
    </main>
  );
}
