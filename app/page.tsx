import Image from "next/image";
import { Section } from "./_components/section";
import { WorkList } from "./_components/work-list";
import { MoreLink } from "./_components/more-link";
import { services } from "@/lib/services";
import { getAllWorks } from "@/lib/works";
import { site } from "@/lib/site";

export default function Home() {
  const works = getAllWorks().slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="container-x pt-20 pb-8 md:pt-36">
        <p className="text-xs tracking-[0.25em] text-sub uppercase">
          {site.nameJa} / {site.name} — {site.jobTitle}
        </p>
        <h1 className="mt-8 text-[clamp(2.75rem,8vw,6.5rem)] leading-[1.05] font-bold tracking-tight">
          Building software
          <br />
          that lasts.
        </h1>
        <div className="mt-12 grid gap-8 md:mt-20 md:grid-cols-12">
          <p className="text-lg leading-relaxed font-bold md:col-span-6 md:text-xl">
            LP の更新から、
            <br />
            業務ツールの実装まで。
          </p>
          <p className="text-[15px] leading-loose text-sub md:col-span-5 md:col-start-8">
            ソフトウェアエンジニアの冨田優斗です。実装だけでなく、依頼・テスト・確認の流れも一緒に整え、安心して任せられる進め方をつくります。
          </p>
        </div>
      </section>

      {/* Profile */}
      <Section id="profile" label="Profile" caption="プロフィール">
        <div className="grid gap-10 md:grid-cols-9 md:gap-8">
          <div className="relative aspect-[4/5] overflow-hidden bg-mist md:col-span-3">
            <Image
              src="/MyProfileImage.jpg"
              alt={`${site.nameJa}のポートレート`}
              fill
              sizes="(min-width: 768px) 22vw, 100vw"
              className="object-cover grayscale"
              priority
            />
          </div>
          <div className="md:col-span-6">
            <p className="text-xl font-bold">
              {site.nameJa}
              <span className="ml-3 text-sm font-normal text-sub">
                {site.name}
              </span>
            </p>
            <p className="mt-2 text-sm text-sub">{site.jobTitle}</p>
            <div className="mt-8 space-y-5 text-[15px] leading-loose">
              <p>
                フロントエンド開発を得意とするソフトウェアエンジニアです。toC・toB
                向けの Web
                サービスや業務向けの管理画面の開発に携わってきました。
              </p>
              <p>
                開発では「どうすればコードの品質が良くなるか」「ユーザーにとってわかりやすい
                UI・UX になっているか」を常に意識しています。Storybook
                やフロントエンドのテストを取り入れ、壊れにくく育てやすいプロダクトづくりを大切にしています。
              </p>
              <p>
                現在は個人として活動しながら、将来的な法人化を見据えて準備を進めています。
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Works */}
      <Section label="Works" caption="実績">
        <WorkList works={works} />
        <MoreLink href="/works">すべての実績を見る</MoreLink>
      </Section>
      {/* Service */}
      <Section label="Service" caption="提供サービス">
        <ul className="grid border-t border-ink sm:grid-cols-2">
          {services.map((service, i) => (
            <li
              key={service.no}
              className={`border-b border-line py-8 sm:px-0 ${
                i % 2 === 0 ? "sm:pr-8" : "sm:border-l sm:pl-8"
              }`}
            >
              <p className="text-xs text-sub tabular-nums">{service.no}</p>
              <h3 className="mt-3 text-lg font-bold">{service.title}</h3>
              <p className="mt-1 text-sm text-sub">{service.titleJa}</p>
              <p className="mt-5 text-sm leading-loose">{service.summary}</p>
            </li>
          ))}
        </ul>
        <MoreLink href="/service">サービスの詳細を見る</MoreLink>
      </Section>
    </>
  );
}
