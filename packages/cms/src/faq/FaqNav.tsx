import Link from "next/link";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "ui";

import { FAQ_FOOTER_HEADING, type FaqNavCategory, type FaqNavGroup } from "./data";

function CategoryLinks({ categories }: { categories: FaqNavCategory[] }) {
  return (
    <ul className="flex list-none flex-col gap-2 p-0">
      {categories.map((category) => (
        <li key={category.uid}>
          {category.href ? (
            <Link
              href={category.href}
              className="text-primary no-underline hover:underline"
            >
              {category.title}
            </Link>
          ) : (
            <span>{category.title}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Sidebar: one collapsible block per group. The group that contains the
 * page being viewed starts open — derived from `currentGroupId`, not a
 * hand-set "current" flag.
 */
export function FaqAsideNav({
  groups,
  currentGroupId,
}: {
  groups: FaqNavGroup[];
  currentGroupId: string | null;
}) {
  return (
    <nav aria-label="FAQ categories" data-faq-nav="aside">
      {groups.map((group) => (
        <Accordion
          key={group.id}
          type="single"
          collapsible
          defaultValue={group.id === currentGroupId ? "group" : undefined}
          className="block border-t py-1 last:border-b"
        >
          <AccordionItem value="group" className="border-b-0">
            <AccordionTrigger className="items-center! gap-3 py-2!">
              <h3 className="flex-1 text-base font-bold">{group.title}</h3>
            </AccordionTrigger>
            <AccordionContent>
              <div className="mt-3 pl-1">
                <CategoryLinks categories={group.categories} />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ))}
    </nav>
  );
}

/** Footer: always-open grid on sm:+, collapsible accordion on mobile. */
export function FaqFooterNav({ groups }: { groups: FaqNavGroup[] }) {
  return (
    <>
      {groups.map((group, index) => (
        <div key={group.id} data-faq-nav="footer">
          <div className="hidden sm:block">
            <h3 className="mb-3 text-base font-bold">{group.title}</h3>
            <CategoryLinks categories={group.categories} />
          </div>

          <div className="sm:hidden">
            {index === 0 ? (
              <h2 className="mb-2 text-xl font-bold">{FAQ_FOOTER_HEADING}</h2>
            ) : null}
            <Accordion type="single" collapsible className="border-b">
              <AccordionItem value="group" className="border-t border-b-0">
                <AccordionTrigger className="items-center! gap-3 py-3!">
                  <h3 className="flex-1 text-base font-bold">{group.title}</h3>
                </AccordionTrigger>
                <AccordionContent>
                  <CategoryLinks categories={group.categories} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      ))}
    </>
  );
}
