"use client";

import { useState } from "react";
import { PrismicRichText } from "@prismicio/react";

import { Card, CardContent, CardHeader, CardTitle } from "ui";

import type { FaqQuestionItem } from "./data";

/**
 * Active Q&A card + related-question switcher. All the category's answers
 * arrive with the page, so switching is instant (no navigation); the URL is
 * kept in sync so the visible question can still be shared or bookmarked.
 */
export function FaqQuestionSwap({
  items,
  activeUid,
  relatedHeading = "Related question",
}: {
  items: FaqQuestionItem[];
  activeUid: string;
  relatedHeading?: string;
}) {
  const [currentUid, setCurrentUid] = useState(activeUid);
  const active = items.find((item) => item.uid === currentUid) ?? items[0];

  if (!active) return null;

  function select(uid: string) {
    setCurrentUid(uid);
    // Swap only the last path segment so any locale prefix is preserved.
    const segments = window.location.pathname.split("/");
    segments[segments.length - 1] = uid;
    window.history.replaceState(null, "", segments.join("/"));
  }

  return (
    <div className="mt-6 flex flex-col gap-4" data-faq="question-swap">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{active.question}</CardTitle>
        </CardHeader>
        <CardContent className="[&_a]:text-primary [&_p]:mb-3 [&_p]:leading-relaxed">
          <PrismicRichText field={active.answer} />
        </CardContent>
      </Card>

      {items.length > 1 ? (
        <Card className="bg-muted">
          <CardHeader>
            <CardTitle className="text-base">{relatedHeading}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex list-none flex-col gap-2 p-0">
              {items
                .filter((item) => item.uid !== active.uid)
                .map((item) => (
                  <li key={item.uid}>
                    <button
                      type="button"
                      onClick={() => select(item.uid)}
                      className="w-full rounded px-2 py-2 text-left font-semibold text-primary hover:bg-accent hover:underline"
                    >
                      {item.question}
                    </button>
                  </li>
                ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
