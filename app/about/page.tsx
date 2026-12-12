import Link from "next/link";
import { Section } from "../_components/section";
import { pageMetadata } from "@/lib/metadata";
import { servicePath, services } from "@/lib/services";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "運営者情報",
  description: `${site.tradeName}（${site.nameJa}）の運営者情報です。屋号、代表者、提供しているサービス、お問い合わせ方法をまとめています。`,
  path: "/about",
});

/** 運営者情報。対応エリア・訪問対応は載せない（2026-12 オーナー判断） */
export default function AboutPage() {
  const rows: Array<[string, React.ReactNode]> = [
    ["屋号", site.tradeName],
    [
      "代表者",
      <>
        {site.nameJa}（{site.name}）
      </>,
    ],
    [
      "事業内容",
      <ul key="services">
        {services.map((service) => (
          <li key={service.slug}>
            <Link href={servicePath(service)}>{service.titleJa}</Link>
          </li>
        ))}
      </ul>,
    ],
    [
      "経歴",
      <Link key="profile" href="/#profile">
        プロフィールと経歴を見る
      </Link>,
    ],
    [
      "お問い合わせ",
      <>
        <Link href="/#contact">お問い合わせフォーム</Link>
        からご連絡ください。ご相談・お見積りは無料です。
      </>,
    ],
    [
      "個人情報の扱い",
      <Link key="privacy" href="/privacy">
        プライバシーについて
      </Link>,
    ],
  ];

  return (
    <Section label="About" title="運営者情報" as="h1">
      <div className="markdown max-w-[56rem] rounded-lg border border-line bg-card p-6 md:p-12">
        <table>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
