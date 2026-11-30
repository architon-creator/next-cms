import type { ReactNode } from "react";
import Link from "next/link";

import { cn } from "../lib/utils";
import Breadcrumbs from "../slices/Breadcrumbs";
import { BreadcrumbsProvider } from "../slices/breadcrumbs-context";
import {
  FAQ_HUB_HREF,
  FAQ_HUB_LABEL,
  getFaqNavigation,
  type FaqCategoryPageData,
  type FaqQuestionItem,
  type FaqQuestionPageData,
} from "./data";
import { FaqAsideNav, FaqFooterNav } from "./FaqNav";
import { FaqQuestionSwap } from "./FaqQuestionSwap";

// Breadcrumbs reads its trail from context; the slice props are only echoed
// into data-attributes, so a minimal stand-in is enough.
// biome-ignore lint/suspicious/noExplicitAny: stand-in for a Prismic slice's props
const breadcrumbsProps: any = {
  slice: {
    slice_type: "breadcrumbs",
    variation: "default",
    primary: { separator: "/" },
    items: [],
  },
};

async function FaqLayout({
  title,
  breadcrumbs,
  currentGroupId,
  children,
}: {
  title: string;
  breadcrumbs: { label: string; href: string | null }[];
  currentGroupId: string | null;
  children: ReactNode;
}) {
  const groups = await getFaqNavigation();

  return (
    <BreadcrumbsProvider breadcrumbs={breadcrumbs}>
      <div
        className={cn(
          "mx-auto grid max-w-[1200px] grid-cols-1 gap-8 p-6",
          "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        )}
      >
        <div className="md:col-span-2">
          <Breadcrumbs {...breadcrumbsProps} />
          <section className="mt-4">
            <h1 className="mb-2 text-4xl font-semibold">{title}</h1>
          </section>
        </div>

        <main className="min-w-0">{children}</main>

        <aside className="min-w-0">
          <FaqAsideNav groups={groups} currentGroupId={currentGroupId} />
        </aside>

        <footer className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-4 md:col-span-2">
          <FaqFooterNav groups={groups} />
        </footer>
      </div>
    </BreadcrumbsProvider>
  );
}

function QuestionLinks({ questions }: { questions: FaqQuestionItem[] }) {
  if (questions.length === 0) {
    return (
      <p className="mt-6 text-muted-foreground">No questions have been added yet.</p>
    );
  }

  return (
    <ol className="mt-6 list-none p-0" data-faq="question-list">
      {questions.map((item) => (
        <li className="border-b" key={item.uid}>
          {item.href ? (
            <Link
              href={item.href}
              className="flex items-center gap-4 rounded px-2 py-4 text-inherit no-underline hover:cursor-pointer hover:bg-accent"
            >
              <span className="flex-1 text-foreground">{item.question}</span>
              <span aria-hidden className="text-muted-foreground">
                ›
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-4 px-2 py-4">
              <span className="flex-1 text-foreground">{item.question}</span>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Level 2: a category and its questions. */
export function FaqCategoryPage({ data }: { data: FaqCategoryPageData }) {
  return (
    <FaqLayout
      title={data.category.title}
      currentGroupId={data.groupId}
      breadcrumbs={[
        { label: FAQ_HUB_LABEL, href: FAQ_HUB_HREF },
        { label: data.category.title, href: null },
      ]}
    >
      <QuestionLinks questions={data.questions} />
    </FaqLayout>
  );
}

/** Level 3: one question's answer plus a switcher for its siblings. */
export function FaqQuestionPage({ data }: { data: FaqQuestionPageData }) {
  return (
    <FaqLayout
      title={data.question.question}
      currentGroupId={data.groupId}
      breadcrumbs={[
        { label: FAQ_HUB_LABEL, href: FAQ_HUB_HREF },
        ...(data.category
          ? [{ label: data.category.title, href: `/${data.category.uid}` }]
          : []),
        { label: "FAQ Details", href: null },
      ]}
    >
      <FaqQuestionSwap items={data.siblings} activeUid={data.question.uid} />
    </FaqLayout>
  );
}
