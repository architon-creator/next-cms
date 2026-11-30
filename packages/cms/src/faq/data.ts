import { cache } from "react";
import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";

import { createClient } from "../prismicio";

/**
 * Data layer for the FAQ system.
 *
 * The FAQ is three linked Prismic types — `faq_group` (the 6 headings),
 * `faq_category` (the topic pages, e.g. "Payment") and `faq_question` — so
 * the sidebar, footer and every link are DERIVED from these documents.
 * Nothing here is hand-maintained per page: add a category in Prismic and
 * every FAQ page picks it up.
 */

export const FAQ_HUB_LABEL = "FAQ and Inquiries";
export const FAQ_HUB_HREF = "/faq";
/** Mobile-only section heading shown above the footer accordion. */
export const FAQ_FOOTER_HEADING = "User Guide";

export type FaqNavCategory = {
  uid: string;
  title: string;
  /** null when the category has nothing to open yet (renders as plain text). */
  href: string | null;
};

export type FaqNavGroup = {
  id: string;
  title: string;
  categories: FaqNavCategory[];
};

export type FaqQuestionItem = {
  uid: string;
  question: string;
  answer: Content.FaqQuestionDocumentData["answer"];
  /** A question only gets its own page once it has an answer. */
  href: string | null;
};

function bySortOrder<T extends { data: { sort_order: number | null } }>(a: T, b: T) {
  return (
    (a.data.sort_order ?? Number.MAX_SAFE_INTEGER) -
    (b.data.sort_order ?? Number.MAX_SAFE_INTEGER)
  );
}

function relatedId(link: unknown): string | null {
  return prismic.isFilled.contentRelationship(link as never) &&
    !(link as { isBroken?: boolean }).isBroken
    ? (link as { id: string }).id
    : null;
}

/** One fetch of the whole FAQ, de-duplicated per request. */
const loadFaq = cache(async () => {
  const client = createClient();
  const [groups, categories, questions] = await Promise.all([
    client.getAllByType("faq_group"),
    client.getAllByType("faq_category"),
    client.getAllByType("faq_question"),
  ]);

  return {
    groups: [...groups].sort(bySortOrder),
    categories: [...categories].sort(bySortOrder),
    questions: [...questions].sort(bySortOrder),
  };
});

function toQuestionItem(doc: Content.FaqQuestionDocument): FaqQuestionItem {
  const answered = prismic.isFilled.richText(doc.data.answer);
  return {
    uid: doc.uid!,
    question: doc.data.question ?? "",
    answer: doc.data.answer,
    href: answered ? `/${doc.uid}` : null,
  };
}

/** Groups → categories, in editor-defined order. Drives the aside + footer. */
export const getFaqNavigation = cache(async (): Promise<FaqNavGroup[]> => {
  const { groups, categories, questions } = await loadFaq();
  const categoriesWithQuestions = new Set(
    questions.map((q) => relatedId(q.data.category)).filter(Boolean),
  );

  return groups.map((group) => ({
    id: group.id,
    title: group.data.title ?? "",
    categories: categories
      .filter((category) => relatedId(category.data.group) === group.id)
      .map((category) => {
        const target = category.data.target_page;
        const targetUid =
          relatedId(target) && "uid" in target && target.uid ? target.uid : null;
        const href = targetUid
          ? `/${targetUid}`
          : categoriesWithQuestions.has(category.id)
            ? `/${category.uid}`
            : null;
        return { uid: category.uid!, title: category.data.title ?? "", href };
      }),
  }));
});

export type FaqCategoryPageData = {
  category: {
    uid: string;
    title: string;
    metaTitle: string | null;
    metaDescription: string | null;
  };
  groupId: string | null;
  questions: FaqQuestionItem[];
};

export async function getFaqCategoryPage(
  uid: string,
): Promise<FaqCategoryPageData | null> {
  const { categories, questions } = await loadFaq();
  const category = categories.find((c) => c.uid === uid);
  if (!category) return null;

  const categoryQuestions = questions.filter(
    (q) => relatedId(q.data.category) === category.id,
  );
  // A category with nothing in it has no page (the nav shows it as plain text).
  if (categoryQuestions.length === 0) return null;

  return {
    category: {
      uid,
      title: category.data.title ?? uid,
      metaTitle: category.data.meta_title,
      metaDescription: category.data.meta_description,
    },
    groupId: relatedId(category.data.group),
    questions: categoryQuestions.map(toQuestionItem),
  };
}

export type FaqQuestionPageData = {
  question: FaqQuestionItem & {
    metaTitle: string | null;
    metaDescription: string | null;
  };
  category: { uid: string; title: string } | null;
  groupId: string | null;
  /** Every answered question in the same category, the current one included. */
  siblings: FaqQuestionItem[];
};

export async function getFaqQuestionPage(
  uid: string,
): Promise<FaqQuestionPageData | null> {
  const { categories, questions } = await loadFaq();
  const doc = questions.find((q) => q.uid === uid);
  if (!doc || !prismic.isFilled.richText(doc.data.answer)) return null;

  const categoryId = relatedId(doc.data.category);
  const category = categories.find((c) => c.id === categoryId);

  return {
    question: {
      ...toQuestionItem(doc),
      metaTitle: doc.data.meta_title,
      metaDescription: doc.data.meta_description,
    },
    category: category ? { uid: category.uid!, title: category.data.title ?? "" } : null,
    groupId: category ? relatedId(category.data.group) : null,
    siblings: questions
      .filter((q) => relatedId(q.data.category) === categoryId)
      .filter((q) => prismic.isFilled.richText(q.data.answer))
      .map(toQuestionItem),
  };
}

/** Every UID that has an FAQ page — for generateStaticParams / sitemap. */
export async function getFaqPageUids(): Promise<string[]> {
  const { categories, questions } = await loadFaq();
  const withQuestions = new Set(questions.map((q) => relatedId(q.data.category)));
  return [
    ...categories.filter((c) => withQuestions.has(c.id)).map((c) => c.uid!),
    ...questions
      .filter((q) => prismic.isFilled.richText(q.data.answer))
      .map((q) => q.uid!),
  ];
}
