import { getTranslations, setRequestLocale } from "next-intl/server";
import { Badge } from "@projectx/ui";
import { Link } from "@/i18n/navigation";
import { Preview } from "@/components/preview";
import { VariantSwitch } from "@/components/variant";
import { COMPONENTS } from "@/content/catalog";
import { VOORBEELDEN } from "@/content/voorbeelden";
import { demoSource, htmlSource } from "@/lib/source";

export async function generateMetadata() {
  const t = await getTranslations("examples");
  return { title: `${t("title")} — ProjectX UI` };
}

export default async function VoorbeeldenPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("examples");

  return (
    <div className="docs-body docs-body-wide">
      <Badge tone="accent">{t("badge")}</Badge>
      <h1 className="docs-title" style={{ marginTop: 14 }}>{t("title")}</h1>
      <p className="docs-lead">{t("lead")}</p>
      <VariantSwitch />

      {VOORBEELDEN.map((voorbeeld) => (
        <div className="docs-section" key={voorbeeld.key}>
          <h2 className="docs-section-title">{t(`${voorbeeld.id}Title`)}</h2>
          <p className="docs-section-desc">{t(`${voorbeeld.id}Desc`)}</p>
          <Preview
            demoKey={voorbeeld.key}
            code={demoSource(voorbeeld.key)}
            html={{ css: htmlSource("css", voorbeeld.key), tailwind: htmlSource("tailwind", voorbeeld.key) }}
            hasTailwind
            align="block"
          />
          <p className="docs-section-desc" style={{ marginTop: 12 }}>
            {t("uses")}{" "}
            {voorbeeld.components.map((slug, index) => (
              <span key={slug}>
                <Link href={`/docs/componenten/${slug}`} style={{ color: "var(--accent)" }}>
                  {COMPONENTS.find((c) => c.slug === slug)?.name ?? slug}
                </Link>
                {index < voorbeeld.components.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}
