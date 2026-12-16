/**
 * /ai-use-cases に載せる「他社の公開事例」。Devanect が支援した事例ではない。
 *
 * 載せるときの決まり（2026-12-16）:
 * - 出典を開いて、会社名・内容・数値が書いてあることを確かめたものだけを載せる
 * - 数値は出典の書き方どおり。計算し直したり、言い換えて大きく見せたりしない
 * - 成果の文は「〜と紹介されています」のように、出典の発表であることが分かる形にする
 * - 文章は自分の言葉で要約する（出典の文章・画像・ロゴを転載しない）
 * - 金額（円・万円）の数値は載せない（サイトの価格表示と紛れないように）
 * - 業種では分けない。並びは業務の種類でまとめる
 */

/** 出典の種類。読み手が「誰の発表か」を判断できるように表示する */
export type SourceKind =
  "公的機関" | "業界団体" | "企業の発表" | "報道" | "ツール提供会社";

/** 業務の種類。ページではこの順にまとめて並べる */
export const aiTaskOrder = [
  "注文の受付",
  "請求書・経理",
  "書類づくり・集計",
  "問い合わせ・メール",
  "議事録・報告書",
] as const;

export type AiTask = (typeof aiTaskOrder)[number];

export type AiUseCase = {
  /** ページ内リンク用の ID（英小文字とハイフン） */
  id: string;
  /** どの業務の事例か */
  task: AiTask;
  /** 会社名（出典の表記どおり） */
  company: string;
  /** 業種・規模など、出典に書いてある会社の情報 */
  profile: string;
  /** AI を使う前の作業 */
  before: string;
  /** AI をどう使ったか */
  withAi: string;
  /** 出典が紹介している成果。出典の発表であることが分かる文にする */
  outcome: string;
  source: {
    publisher: string;
    title: string;
    url: string;
    /** 公開日（分かるときだけ。例: 2025年6月） */
    published?: string;
    kind: SourceKind;
  };
};

/** 出典を確かめた日 */
export const aiUseCasesCheckedAt = "2026-12-16";

export const aiUseCases: readonly AiUseCase[] = [
  {
    id: "sato-mokuzai",
    task: "注文の受付",
    company: "佐藤木材工業株式会社 東京支社",
    profile: "業務用割り箸の専門商社（埼玉県川口市）",
    before:
      "注文の8割超がFAX。手書きの注文書を読み解き、取引先ごとに違う商品名を特定して、ベテランの事務員が手で入力していました。",
    withAi:
      "FAXの注文書をAI-OCRで読み取り、受発注のシステムを通して販売管理ソフトへ取り込む形にしました。",
    outcome:
      "繁忙期に2名で午前中いっぱいかかっていた作業が、数分で終わるようになったと紹介されています。",
    source: {
      publisher: "インフォマート（フーズチャネル）",
      title:
        "IT専任者不在でもDX！業務用割り箸商社のペーパーレス改革～佐藤木材工業",
      url: "https://foods-ch.infomart.co.jp/interview/seller/209919",
      published: "2025年10月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "chichiyasu",
    task: "注文の受付",
    company: "チチヤス株式会社",
    profile: "乳業メーカー（広島県廿日市市）",
    before:
      "注文の9割以上がFAXで、1日約380枚。受信の確認・入力・二重チェックに最大7名があたっていました。",
    withAi:
      "FAXの注文書をAI-OCRで読み取り、人は読み取った結果の確認にまわる形にしました。",
    outcome:
      "受注の体制が最大7名から4名になり、1枚あたりの処理が3分から1分程度に短くなったと紹介されています。",
    source: {
      publisher: "インフォマート（フーズチャネル）",
      title:
        "チチヤスが挑むFAX受注のデジタル化。『発注書AI-OCR（invox）』で入力ミスと作業時間を削減",
      url: "https://foods-ch.infomart.co.jp/interview/seller/339934",
      published: "2026年10月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "everloy",
    task: "注文の受付",
    company: "エバーロイ商事株式会社",
    profile: "超硬工具などの専門商社（大阪ほか、従業員約80名）",
    before:
      "取引先から届く注文書や図面を見ながら、品名や個数を手で入力していました。",
    withAi:
      "AI-OCRで注文書を読み取り、品名などを入力済みのデータとして取り出すようにしました。",
    outcome:
      "月に約700〜1,000件の文字入力を省けるようになったと紹介されています。",
    source: {
      publisher: "SmartRead",
      title:
        "受発注の品名入力を年間約1万件自動化！営業から総務・工場へ活用が広がり、全社のDXマインド醸成にも寄与",
      url: "https://www.smartread.jp/case/everloy/",
      published: "2026年10月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "asahi-kyohan",
    task: "注文の受付",
    company: "朝日共販株式会社",
    profile: "水産物の加工・販売（愛媛県伊方町）",
    before:
      "繁忙期に届く通販やFAXの注文書を営業担当者が手で入力し、別の人が二重に確認していました。",
    withAi:
      "AI-OCRと、読み取った結果を人が整えるサービスを組み合わせ、注文データを取り込む形にしました。",
    outcome:
      "繁忙期に延べ100時間かかっていた入力作業が、ほぼなくなったと紹介されています。",
    source: {
      publisher: "SmartRead",
      title:
        "繁忙期の注文入力工数をほぼ0に！お客様一人ひとりへの時間を、さらに豊かに。",
      url: "https://www.smartread.jp/case/seatas/",
      published: "2026年2月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "kurilon",
    task: "注文の受付",
    company: "クリロン化成株式会社",
    profile: "食品包装用フィルムのメーカー（大阪府、従業員250名程度）",
    before:
      "各営業所で、FAXの注文書を見ながら社内システムに手で入力していました。",
    withAi: "AI-OCRで注文書を読み取り、入力の手間を減らしました。",
    outcome:
      "注文書1件の入力が3分から1分になり、1日あたり約50時間の作業が16時間になったと紹介されています。",
    source: {
      publisher: "SmartRead",
      title:
        "毎日の注文書処理時間を50％以上削減！全社で受注業務の最適化が可能になり、新規事業へ業務シフトも",
      url: "https://www.smartread.jp/case/kurilon/",
      published: "2024年8月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "ryukyu-works",
    task: "注文の受付",
    company: "琉球ワークス株式会社",
    profile: "沖縄土産品の卸売（沖縄県名護市、従業員35名）",
    before:
      "FAXやメールの注文、手書きの棚卸表を見ながら、販売管理システムに手で入力していました。",
    withAi:
      "受発注システムを入れたうえで、残ったFAX・メールの注文や手書きの帳票をAI-OCRで読み取り、販売管理システムへつなぎました。",
    outcome:
      "AI-OCRで大体95%ぐらいの精度で読み取れており、違う部分だけを人が直していると紹介されています。",
    source: {
      publisher: "中小企業基盤整備機構（ここからアプリ）",
      title:
        "IT専門家との伴走で売上3倍へ。4,000点の土産品を扱う卸売業が挑んだDXの全貌",
      url: "https://digiwith.smrj.go.jp/cocoapp/case/ryukyuworks.html",
      published: "2026年3月",
      kind: "公的機関",
    },
  },
  {
    id: "flystar",
    task: "注文の受付",
    company: "フライスター株式会社",
    profile: "パン粉などの食品メーカー（横浜市、従業員166人）",
    before:
      "月およそ15,000件の注文のうち、約9,500件がFAX。基幹システムへ手で入力していました。",
    withAi:
      "注文を読み取るAIに、過去の出荷実績をもとに略称の商品名や顧客名を正式な名前へ置き換えさせ、RPAで基幹システムへ登録する形にしました。",
    outcome:
      "月およそ15,000件のうち、5,500件程度の入力がAIに置き換わったと紹介されています。",
    source: {
      publisher: "電子情報技術産業協会（JEITA）",
      title: "IT ユーザトレンド調査（2025）AI 関連事例紹介",
      url: "https://home.jeita.or.jp/it/file/jirei0316.pdf",
      published: "2026年3月",
      kind: "業界団体",
    },
  },
  {
    id: "nabel",
    task: "注文の受付",
    company: "株式会社ナベル",
    profile: "産業用ジャバラのメーカー（三重県伊賀市、従業員199名）",
    before:
      "FAXやメールで受けた注文の内容と発注書のPDFを、目で見比べて確認していました。",
    withAi:
      "書類を突き合わせるAIで、受注データと発注書の食い違いを洗い出すようにしました。",
    outcome:
      "受注チェックの体制が3名から1名になり、作業時間も約半分になったと紹介されています。",
    source: {
      publisher: "株式会社Leach（PR TIMES）",
      title:
        "年間2万件の受注チェックを3名→1名体制へ ── 三重県の老舗ジャバラメーカー・ナベルが書類突合AI「突合.com」で業務時間を約半減",
      url: "https://prtimes.jp/main/html/rd/p/000000026.000153035.html",
      published: "2026年4月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "matsumoto-unyu",
    task: "請求書・経理",
    company: "松本運輸倉庫株式会社",
    profile: "運輸・物流（従業員1〜49名の区分）",
    before: "毎月300件以上の請求書や経費精算を、すべて手で入力していました。",
    withAi:
      "請求書をAI-OCRで読み取り、過去の処理をもとにAIが仕訳を提案する仕組みにしました。",
    outcome: "手入力の時間が体感で2分の1に減ったと紹介されています。",
    source: {
      publisher: "バクラク（株式会社LayerX）",
      title:
        "明治40年創業の松本運輸倉庫がグループ全体で経理DX推進。手入力時間を1/2に削減し、属人化を解消",
      url: "https://bakuraku.jp/case/mtw-group/",
      published: "2025年9月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "yoshinobu",
    task: "請求書・経理",
    company: "株式会社好信",
    profile: "ねじ・機械加工部品の専門商社（名古屋市）",
    before:
      "請求書をPDFにして手で入力し、毎月約200件の振込依頼を1件ずつ確認していました。",
    withAi:
      "請求書をAI-OCRで読み取り、入力と支払いのチェックをほぼ自動にしました。",
    outcome:
      "おおまかな見積もりで、月10時間前後の削減につながったと紹介されています。",
    source: {
      publisher: "バクラク（株式会社LayerX）",
      title:
        "請求書処理で月10時間、帳簿書類の保存では月40時間を削減！老舗専門商社が挑む、バックオフィスのバクラク化",
      url: "https://bakuraku.jp/case/bakuraku-series/yoshinobu",
      published: "2024年4月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "sanyo-kinzoku",
    task: "請求書・経理",
    company: "三洋金属株式会社",
    profile: "廃バッテリーなどのリサイクル（岡山県）",
    before:
      "毎月約100件の請求書の支払いを、ほぼ社長1人がネットバンキングに手で入力していました。",
    withAi:
      "紙の請求書をスキャンしてAI-OCRでデータにし、支払いをまとめて処理する形にしました。",
    outcome:
      "支払い業務にかかる時間が約2日から約1日になったと紹介されています。",
    source: {
      publisher: "株式会社invox（PR TIMES）",
      title:
        "三洋金属株式会社が「invox受取請求書」を導入、事業承継を機に属人化を解消し、支払い業務を2日から1日へ半減",
      url: "https://prtimes.jp/main/html/rd/p/000000185.000054319.html",
      published: "2026年4月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "mitajiri",
    task: "請求書・経理",
    company: "三田尻化学工業株式会社",
    profile: "化学製品のメーカー（山口県、従業員1〜49名の区分）",
    before:
      "年間5,000件以上の納品書・請求書を販売管理システムから印刷して送るなど、バックオフィスの業務をほぼ1人で担っていました。",
    withAi:
      "AI-OCRなどの機能がある請求書発行サービスに切り替え、今の販売管理システムを使ったまま、発行と送付をまとめました。",
    outcome: "請求書の発行業務の工数が約75%減ったと紹介されています。",
    source: {
      publisher: "バクラク（株式会社LayerX）",
      title:
        "販売管理システムとスムーズに！業務フローを大きく変えずに請求書発行業務を約75％時短した老舗企業の業務改革",
      url: "https://bakuraku.jp/case/mitajiri/",
      published: "2025年4月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "morita",
    task: "請求書・経理",
    company: "税理士法人森田事務所",
    profile: "税理士法人（兵庫県・九州に拠点）",
    before:
      "お客様から預かった通帳や領収書などの内容を、会計ソフトへ手で転記していました。",
    withAi:
      "AI-OCRで帳票を読み取り、会計ソフトに取り込める形へ変換するようにしました。",
    outcome:
      "ふるさと納税の書類では、10件で3〜4分かかっていた処理が30秒程度で終わるようになったと紹介されています。",
    source: {
      publisher: "DX Suite（AI inside 株式会社）",
      title:
        "通帳から契約書まで、税理士法人が実践する全方位的なデータ入力自動化",
      url: "https://dx-suite.com/casestudy/other/uservoice72/",
      published: "2026年2月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "nskk",
    task: "請求書・経理",
    company: "株式会社エヌエスケーケー",
    profile: "携帯電話の販売代理店など（神戸市、従業員61名）",
    before:
      "請求書の処理や営業提案書の作成・引き継ぎを、生成AIを使わずに行っていました。",
    withAi:
      "全社員が生成AIを使える環境を整え、毎月すべての部署が改善の成果を報告する仕組みにしました。",
    outcome:
      "取り組みの成果として、請求書処理で月275分、営業提案書の作成・引き継ぎで月300分の削減が紹介されています。",
    source: {
      publisher: "経済産業省",
      title: "「DXセレクション2026」選定企業レポート",
      url: "https://www.meti.go.jp/policy/it_policy/investment/dx-selection/dxselection2026_report.pdf#page=12",
      published: "2026年6月",
      kind: "公的機関",
    },
  },
  {
    id: "clean-system",
    task: "請求書・経理",
    company: "株式会社クリーンシステム",
    profile: "廃棄物処理業（山形市、従業員109名）",
    before: "請求書の発送に、毎年決まって費用がかかっていました。",
    withAi:
      "生成AIを使って、請求書を一括で送るシステムを約1か月で社内でつくりました。",
    outcome: "請求書の発送にかかっていた費用を削減できたと紹介されています。",
    source: {
      publisher: "経済産業省",
      title: "中堅・中小企業等向けDX推進の手引き2025",
      url: "https://www.meti.go.jp/policy/it_policy/investment/dx-chukenchushotebiki/dx-chukenchushotebiki_2025.pdf",
      published: "2025年3月",
      kind: "公的機関",
    },
  },
  {
    id: "iseya",
    task: "請求書・経理",
    company: "株式会社伊勢屋",
    profile: "卸売・小売（従業員1〜49名の区分）",
    before:
      "毎月100通以上届く紙の請求書を、開封からチェック、会計ソフトへの手入力まで、1件30分ほどかけて1人の担当者が処理していました。",
    withAi:
      "請求書を受け取るサービスに集め、AI-OCRで読み取った内容から仕訳まで自動で入力し、今の会計ソフトへ取り込む形にしました。",
    outcome:
      "1件あたり約30分かかっていた請求書の処理が、約1分になったと紹介されています。",
    source: {
      publisher: "バクラク（株式会社LayerX）",
      title:
        "経理部門を5名から2名体制へ。伊勢屋がSS総合会計と挑んだバックオフィス再構築と利益率の改善",
      url: "https://bakuraku.jp/case/iseya/",
      published: "2026年10月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "task-force",
    task: "請求書・経理",
    company: "株式会社タスク・フォース",
    profile: "電気通信工事・電気工事（大阪市、従業員11〜50名の区分）",
    before:
      "受け取った請求書を会計システムに手で仕訳し、ネットバンキングで振込の情報を入力していました。毎月丸2日ほどかかっていました。",
    withAi:
      "請求書のPDFをAI OCRで読み取り、支払先や金額の入力、仕訳と振込データの作成を自動にしました。",
    outcome:
      "請求書の支払いにかかる毎月の作業時間を、1.5日分減らせたと紹介されています。",
    source: {
      publisher: "マネーフォワード クラウド",
      title:
        "「ひとり経理」のお悩みを解決！請求書の受領・支払処理のDX化で、毎月の請求書処理にかかる時間を1.5日分削減",
      url: "https://biz.moneyforward.com/case/9619/",
      published: "2023年8月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "fukuchigumi",
    task: "書類づくり・集計",
    company: "株式会社福地組",
    profile: "総合建設会社（沖縄県嘉手納町）",
    before:
      "協力会社から届く、書式がばらばらの見積書を、表計算ソフトに手で転記していました。",
    withAi: "見積書をAI-OCRで読み取り、データとして書き出す形にしました。",
    outcome:
      "見積書1枚の転記に10〜15分かかっていたのが、1分ほどで済むようになったと紹介されています。",
    source: {
      publisher: "LINE WORKS",
      title:
        "書式の違う見積書の転記作業、月100時間近い削減へ。AI-OCRで大幅に減った、建設現場の過度な残業",
      url: "https://line-works.com/paperon/case/fukuchigumi/",
      published: "2026年10月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "hirayama",
    task: "書類づくり・集計",
    company: "平山建設株式会社",
    profile: "建設会社（千葉県成田市、社員85名）",
    before: "システムを入れても社内に定着しない時期が続いていました。",
    withAi:
      "社員が生成AIを使って、建築コストの概算見積りや提案の仕組みを自分たちでつくっています。",
    outcome:
      "生成AIによる概算見積りは誤差7%以内で、社員の8割以上が日常的にAIを使っていると紹介されています。",
    source: {
      publisher: "日本デジタルトランスフォーメーション推進協会（PR TIMES）",
      title: "日本DX大賞2026「個人表彰式」を開催、DXリーダー賞など4賞6名を表彰",
      url: "https://prtimes.jp/main/html/rd/p/000000167.000115435.html",
      published: "2026年7月",
      kind: "業界団体",
    },
  },
  {
    id: "nissin-partectural",
    task: "書類づくり・集計",
    company: "ニッシン・パーテクチュアル株式会社",
    profile: "金型メーカー（埼玉県春日部市、従業者20人）",
    before:
      "ホームページの記事、展示会の資料、販促資料や契約書などを、生成AIを使わずにつくっていました。",
    withAi:
      "文章や画像をつくる生成AIのツールを、従業員なら誰でも使えるようにしました。",
    outcome: "事務作業にかかる時間が5分の1になったと紹介されています。",
    source: {
      publisher: "日本政策金融公庫 総合研究所",
      title: "調査月報 2026年6月号「中小企業におけるAI活用の実態」",
      url: "https://www.jfc.go.jp/n/findings/pdf/tyousa_gttupou_2606.pdf",
      published: "2026年6月",
      kind: "公的機関",
    },
  },
  {
    id: "optscience",
    task: "書類づくり・集計",
    company: "株式会社オプトサイエンス",
    profile: "光学機器の輸入商社（東京都新宿区、従業員33名）",
    before:
      "営業担当者が海外の論文や英語のマニュアルを読み込み、技術の解説文書や広告を自分でつくっていました。",
    withAi:
      "生成AIに論文の要約や英語マニュアルの翻訳、広告に載せる商品選びとキャッチコピーの案を出させるようにしました。",
    outcome:
      "広告の反応は平均で2倍以上になり、月平均5件程度だった広告からの問い合わせが、多い月には45件になったと紹介されています。",
    source: {
      publisher: "中小企業庁",
      title: "2026年版 中小企業白書（事例2-2-3 株式会社オプトサイエンス）",
      url: "https://www.chusho.meti.go.jp/pamflet/hakusyo/2026/chusho/b2_2_1.html",
      published: "2026年",
      kind: "公的機関",
    },
  },
  {
    id: "inoue",
    task: "問い合わせ・メール",
    company: "株式会社イノウエ",
    profile: "金属の専門商社（社員約40名）",
    before:
      "若手が書いたお客様向けのメールを、先輩社員が毎日1件ずつ添削していました。",
    withAi:
      "先輩の情報を学ばせたAIのスタッフをチャットツールに置き、メールの添削や社内の問い合わせへの回答を任せました。",
    outcome:
      "1件10分・多い日で20件として、先輩社員が1日約200分を営業活動にあてられるようになったと紹介されています。",
    source: {
      publisher: "日本マイクロソフト",
      title:
        "金属専門商社イノウエ、Azure OpenAI Service を基盤とする「バーチャルスタッフ」で営業部の知識継承を”仕組み化”",
      url: "https://www.microsoft.com/ja-jp/biz/smb/cases-inoue",
      kind: "ツール提供会社",
    },
  },
  {
    id: "tajimaya",
    task: "問い合わせ・メール",
    company: "城崎温泉 但馬屋",
    profile: "旅館（兵庫県豊岡市、客室12室・従業員15人）",
    before:
      "国内外のお客様へのメールや口コミへの返信、マニュアルづくりを、若旦那・若女将や支配人が中心になって書いていました。",
    withAi:
      "生成AIで返信文の案をつくり、内容を確かめてから従業員が返信する体制にしました。",
    outcome:
      "事務作業の時間が体感で半分になり、代表者の役割が「書く」から「確認する」に変わったと紹介されています。",
    source: {
      publisher: "観光庁",
      title: "宿泊施設のためのIT活用事例集",
      url: "https://www.mlit.go.jp/kankocho/content/001995115.pdf",
      published: "2026年3月",
      kind: "公的機関",
    },
  },
  {
    id: "tanakagumi",
    task: "議事録・報告書",
    company: "株式会社田中組",
    profile: "総合建設業（北海道、従業員160人）",
    before:
      "専門用語の多い会議の録音を聞き直し、用語を調べながら議事録を書いていました。1時間の会議で2時間近くかかることもありました。",
    withAi:
      "生成AIで録音を文字に起こし、要約と専門用語の解説までさせるようにしました。",
    outcome:
      "2時間かかっていた議事録づくりが、15分で終わるようになったと紹介されています。",
    source: {
      publisher: "エクサウィザーズ",
      title:
        "創業120余年の老舗建設会社はいかにして「デジタル化の壁」を乗り越えるのか？",
      url: "https://exawizards.com/exabase/gpt/case/31298/",
      published: "2026年1月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "hondacars-saitamanishi",
    task: "議事録・報告書",
    company: "株式会社ホンダカーズ埼玉西",
    profile: "Honda の販売店（埼玉県西部、約200名）",
    before:
      "会議中にパソコンでメモをとり、会議のあとにWordやExcelで議事録をまとめていました。",
    withAi:
      "会議の音声をAIで文字に起こして要約し、それをもとに議事録をつくるようにしました。",
    outcome: "議事録の作成時間が60分から5分になったと紹介されています。",
    source: {
      publisher: "LINE WORKS",
      title:
        "議事録作成時間が12分の1に激減！会話に集中できる環境を実現し、会議の質そのものを変革した「LINE WORKS AiNote」の導入効果",
      url: "https://line-works.com/ainote/case/hondacars-saitamanishi/",
      kind: "ツール提供会社",
    },
  },
  {
    id: "takamatsu-seika",
    task: "議事録・報告書",
    company: "高松青果株式会社",
    profile: "青果物の卸売（香川県高松市）",
    before:
      "メールや文書の書き方に決まった型がなく、担当者それぞれの経験に頼っていました。",
    withAi:
      "人が書いた原案を、法人向けの生成AIチャットで整えるようにしました。",
    outcome:
      "報告書の作成時間が約1時間から30分程度に短くなったと紹介されています。",
    source: {
      publisher: "ナレフルチャット",
      title:
        "属人化をなくし、業務を標準化する｜高松青果が目指す「全社員が使えるAI」",
      url: "https://www.knowleful.ai/case/takamatsuseika/",
      published: "2026年9月",
      kind: "ツール提供会社",
    },
  },
  {
    id: "pura-vida",
    task: "議事録・報告書",
    company: "プーラビダ株式会社",
    profile: "訪問看護ステーション（北九州市、従業員26名）",
    before: "看護師にとって、報告書の作成がいちばんの負担でした。",
    withAi:
      "生成AIを使った社内の仕組みで、報告書づくりを支援するようにしました。",
    outcome: "報告書の作成が1時間から5分になったと紹介されています。",
    source: {
      publisher: "経済産業省",
      title: "「DXセレクション2026」選定企業レポート",
      url: "https://www.meti.go.jp/policy/it_policy/investment/dx-selection/dxselection2026_report.pdf#page=4",
      published: "2026年6月",
      kind: "公的機関",
    },
  },
];

/** 業務の種類ごとにまとめる（事例がない種類は出さない） */
export function aiUseCasesByTask() {
  return aiTaskOrder
    .map((task) => ({
      task,
      cases: aiUseCases.filter((item) => item.task === task),
    }))
    .filter((group) => group.cases.length > 0);
}
