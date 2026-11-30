import Link from "next/link";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

import { getFaqNavigation } from "../../faq/data";

export type FaqDirectoryProps = SliceComponentProps<Content.FaqDirectorySlice>;

/**
 * FAQ hub listing. Async server component: the groups and links come from
 * the faq_group / faq_category documents, so adding a category in Prismic
 * updates this page with no slice editing.
 */
export default async function FaqDirectory({ slice }: FaqDirectoryProps) {
  const groups = await getFaqNavigation();

  return (
    <div data-slice-type={slice.slice_type} data-slice-variation={slice.variation}>
      {groups.map((group) => (
        <section key={group.id} className="border-b py-5 first-of-type:border-t">
          <h3 className="mb-3 text-base font-bold">{group.title}</h3>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {group.categories.map((category) =>
              category.href ? (
                <Link
                  key={category.uid}
                  href={category.href}
                  className="text-primary underline"
                >
                  {category.title}
                </Link>
              ) : (
                <span key={category.uid}>{category.title}</span>
              ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
