import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cards, cardSlug, type StudyBlock } from "../../cardData";

const studies = cards.filter((card) => card.reveal === "page" && card.title);

function findStudy(slug: string) {
  return studies.find((card) => card.title && cardSlug(card.title) === slug);
}

function abs(src: string): string {
  return src.startsWith("/") ? src : `/${src}`;
}

export function generateStaticParams() {
  return studies.map((card) => ({ slug: cardSlug(card.title as string) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = findStudy(slug);
  if (!study) return {};
  const heading = study.study?.heading ?? study.title;
  const image = study.heroImage ?? study.image;
  return {
    title: `${heading} — Laxman Regmi`,
    description: study.desc,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      title: heading as string,
      description: study.desc,
      url: `/work/${slug}`,
      type: "article",
      images: image
        ? [{ url: abs(image), alt: heading as string }]
        : undefined,
    },
  };
}

function renderBlock(block: StudyBlock, index: number) {
  if (block.kind === "body") {
    return (
      <p key={index} className="sheet-body-text">
        {block.text}
      </p>
    );
  }
  if (block.kind === "statement") {
    return (
      <p key={index} className="sheet-statement">
        {block.text}
      </p>
    );
  }
  if (block.kind === "figure") {
    return (
      <div key={index} className={block.className ?? "sheet-figure"}>
        <img src={abs(block.src)} alt={block.alt} loading="lazy" />
      </div>
    );
  }
  return (
    <div key={index} className={block.className ?? "sheet-figure-row"}>
      {block.items.map((item) => (
        <figure key={item.src} style={{ aspectRatio: item.ratio }}>
          <img src={abs(item.src)} alt={item.alt} loading="lazy" />
        </figure>
      ))}
    </div>
  );
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = findStudy(slug);
  if (!study) notFound();

  const heading = study.study?.heading ?? study.title;
  const lead = study.study?.lead ?? study.desc;
  const heroSrc = study.heroImage ?? study.image;
  const meta =
    study.study?.meta ?? [
      ["Type", study.kind ?? "Project"],
      ["Year", study.year ?? ""],
    ];

  return (
    <main className="page-sheet" style={{ minHeight: "100svh" }}>
      <div className="page-sheet-inner" style={{ opacity: 1 }}>
        <div className="sheet-header">
          <p style={{ margin: "0 0 24px" }}>
            <a href="/">← Back to stack</a>
          </p>
          <h1>{heading}</h1>
          {lead ? <p className="sheet-lead">{lead}</p> : null}
        </div>

        <div className="sheet-figure">
          {heroSrc ? (
            <img src={abs(heroSrc)} alt={heading as string} />
          ) : (
            study.art
          )}
        </div>

        {study.study?.blocks
          ? study.study.blocks.map(renderBlock)
          : null}
        {!study.study?.blocks && study.overview ? (
          <p className="sheet-body-text">{study.overview}</p>
        ) : null}
        {!study.study?.blocks && study.outcome ? (
          <p className="sheet-statement">{study.outcome}</p>
        ) : null}

        <div className="sheet-footer">
          <dl className="sheet-meta">
            {meta.map(([term, value, link]) => (
              <div key={term}>
                <dt>{term}</dt>
                {link ? (
                  <dd className="sheet-meta-link">
                    <span>{value}</span>
                    <img src="/figma/case/external.svg" alt="" />
                  </dd>
                ) : (
                  <dd>{value}</dd>
                )}
              </div>
            ))}
          </dl>
          <div className="sheet-credits-title">Credits</div>
          <p className="sheet-foot">
            {study.study?.credit ?? "Laxman Regmi"}
          </p>
        </div>
      </div>
    </main>
  );
}
