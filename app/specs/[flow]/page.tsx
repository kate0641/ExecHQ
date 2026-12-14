import { notFound } from "next/navigation";
import { SpecDocument } from "@/components/hub/SpecDocument";
import { HubChrome } from "@/components/layout/HubChrome";
import { TextLink } from "@/components/primitives/TextLink";
import { PAGE_SPECS } from "@/lib/hub-pages";
import { flows, getFlow } from "@/lib/manifest";
import { getSpec } from "@/lib/specs";

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...flows.filter((flow) => !flow.experimental).map((flow) => ({ flow: flow.slug })),
    ...PAGE_SPECS.map((item) => ({ flow: item.slug })),
  ];
}

/** The page's whole title: a flow's spec, one of the current pages' own, or a document with a title of its own. */
function specTitle(slug: string): string | undefined {
  const page = PAGE_SPECS.find((item) => item.slug === slug);
  if (page) return page.title ?? `${page.name}: interaction spec`;
  const flow = getFlow(slug);
  return flow ? `${flow.title}: interaction spec` : undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ flow: string }> }) {
  const title = specTitle((await params).flow);
  return { title: title ?? "Interaction spec" };
}

/**
 * One interaction spec, read from `specs/<slug>.md` at build time and shown on
 * its own page: a flow's, or one of the current pages' own (`PAGE_SPECS`). The
 * hub links here instead of carrying the spec inline.
 */
export default async function SpecPage({ params }: { params: Promise<{ flow: string }> }) {
  const slug = (await params).flow;
  const title = specTitle(slug);
  if (!title) notFound();
  const spec = getSpec(slug);

  return (
    <HubChrome
      page="hub"
      bare
      title={title}
      intro={
        <p>
          <TextLink href="/" tone="standalone">
            Back to the file hub
          </TextLink>
        </p>
      }
    >
      {spec.content ? (
        <SpecDocument source={spec.content} />
      ) : (
        <p>
          No spec file yet. It lives at <code>{spec.path}</code>.
        </p>
      )}
    </HubChrome>
  );
}
