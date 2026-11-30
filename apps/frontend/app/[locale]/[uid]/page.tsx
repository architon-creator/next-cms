import { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import {
  BreadcrumbsProvider,
  createClient,
  FaqCategoryPage,
  FaqQuestionPage,
  getFaqCategoryPage,
  getFaqPageUids,
  getFaqQuestionPage,
  PageContext,
  SliceRenderer,
} from "cms";

import { cn } from "@/lib/utils";
import { formatLabel } from "@/lib/format-label";

type PageProps = { params: Promise<{ locale: string; uid: string }> };

export default async function Page({ params }: PageProps) {
  const { locale, uid } = await params;
  setRequestLocale(locale);
  // Data-driven FAQ pages (faq_category / faq_question documents) are checked
  // first, so a FAQ UID always wins over an old hand-built content_page of the
  // same name. Before those documents exist this finds nothing and falls through.
  const category = await getFaqCategoryPage(uid);
  if (category) return <FaqCategoryPage data={category} />;

  const question = await getFaqQuestionPage(uid);
  if (question) return <FaqQuestionPage data={question} />;

  const client = createClient();
  const page = await client.getByUID("content_page", uid).catch(() => notFound());

  const context: PageContext = {
    breadcrumbs: [
      {
        label: page.data.breadcrumb_level_1_label,
        href: page.data.breadcrumb_level_1_href,
      },
      {
        label: page.data.breadcrumb_level_2_label,
        href: page.data.breadcrumb_level_2_href,
      },
      {
        label: page.data.breadcrumb_level_3_label,
        href: page.data.breadcrumb_level_3_href,
      },
    ],
  };

  const hasAside = page.data.aside.length > 0;
  const hasFooter = page.data.footer.length > 0;

  return (
    <BreadcrumbsProvider breadcrumbs={context.breadcrumbs}>
      <div
        className={cn(
          "mx-auto grid max-w-[1200px] grid-cols-1 gap-8 p-6",
          hasAside && "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        )}
      >
        <div className="md:col-span-2">
          {page.data.heading.map((slice, index) => (
            <SliceRenderer key={`heading-${index}`} slice={slice} />
          ))}
        </div>

        <main className={cn("min-w-0", !hasAside && "md:col-span-2")}>
          {page.data.main.map((slice, index) => (
            <SliceRenderer key={`main-${index}`} slice={slice} />
          ))}
        </main>

        {hasAside ? (
          <aside className="min-w-0">
            {page.data.aside.map((slice, index) => (
              <SliceRenderer key={`aside-${index}`} slice={slice} />
            ))}
          </aside>
        ) : null}

        {hasFooter ? (
          <footer className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-4 md:col-span-2">
            {page.data.footer.map((slice, index) => (
              <SliceRenderer key={`footer-${index}`} slice={slice} />
            ))}
          </footer>
        ) : null}
      </div>
    </BreadcrumbsProvider>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { uid } = await params;

  const category = await getFaqCategoryPage(uid);
  const question = category ? null : await getFaqQuestionPage(uid);
  if (category || question) {
    const title = category
      ? category.category.metaTitle || category.category.title
      : question!.question.metaTitle || question!.question.question;
    const description =
      (category
        ? category.category.metaDescription
        : question!.question.metaDescription) || undefined;

    return {
      title,
      description,
      alternates: { canonical: `/${uid}` },
      openGraph: { title, description, type: "article" },
    };
  }

  const client = createClient();
  const page = await client.getByUID("content_page", uid).catch(() => notFound());

  // Falls back to the slug when editors haven't filled in the Meta tab yet.
  const title = page.data.meta_title || formatLabel(page.uid!);
  const description = page.data.meta_description || undefined;

  return {
    title,
    description,
    alternates: { canonical: `/${page.uid}` },
    openGraph: { title, description, type: "article" },
  };
}

export async function generateStaticParams() {
  const client = createClient();
  const pages = await client.getAllByType("content_page");

  const faqUids = await getFaqPageUids();
  const uids = new Set([...pages.map((page) => page.uid!), ...faqUids]);

  return [...uids].map((uid) => ({ uid }));
}
