<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HomepageSetting extends Model
{
    protected $fillable = [
        // Hero
        'hero_heading', 'hero_heading_ja',
        'hero_subtext', 'hero_subtext_ja',
        'hero_tagline', 'hero_tagline_ja',
        'hero_image',

        // Corporate
        'corp_heading', 'corp_heading_ja',
        'corp_para1',   'corp_para1_ja',
        'corp_para2',   'corp_para2_ja',

        // Stats
        'stat1_value', 'stat1_label', 'stat1_label_ja', 'stat1_sub', 'stat1_sub_ja',
        'stat2_value', 'stat2_label', 'stat2_label_ja', 'stat2_sub', 'stat2_sub_ja',
        'stat3_value', 'stat3_label', 'stat3_label_ja', 'stat3_sub', 'stat3_sub_ja',
        'stat4_value', 'stat4_label', 'stat4_label_ja', 'stat4_sub', 'stat4_sub_ja',

        // Feature cards
        'feat1_label', 'feat1_label_ja', 'feat1_sub', 'feat1_sub_ja',
        'feat2_label', 'feat2_label_ja', 'feat2_sub', 'feat2_sub_ja',
        'feat3_label', 'feat3_label_ja', 'feat3_sub', 'feat3_sub_ja',
        'feat4_label', 'feat4_label_ja', 'feat4_sub', 'feat4_sub_ja',

        // Section intros
        'services_intro',  'services_intro_ja',
        'solutions_intro', 'solutions_intro_ja',
        'updates_intro',   'updates_intro_ja',
    ];

    /* ─────────────────────────────────────────────────────────────
     |  Redesign fields (EN + JA pairs share a base name)
     ───────────────────────────────────────────────────────────── */

    /** Bilingual text fields: <key> and <key>_ja columns */
    public const BILINGUAL = [
        // Hero
        'hero_eyebrow', 'hero_highlight',
        'hero_cta1_label', 'hero_cta2_label',
        'hero_image_title', 'hero_image_sub',
        // 01 What we do
        'services_label', 'services_heading', 'services_card_cta',
        // 02 Who we serve
        'industries_label', 'industries_heading', 'industries_intro',
        // 03 Products & solutions
        'solutions_label', 'solutions_heading', 'solutions_card_cta', 'other_solutions_label',
        // 04 Our work / case studies
        'work_label', 'work_heading', 'work_intro', 'work_card_cta',
        // 05 Why Indo-Sakura
        'why_label', 'why_cta_label',
        // 06 Japan-India business bridge
        'bridge_label', 'bridge_heading', 'bridge_intro', 'bridge_cta_label',
        // 07 Insights & resources
        'insights_label', 'insights_heading', 'insights_intro', 'insights_card_cta',
        // 08 Let's build together
        'build_label', 'build_heading', 'build_intro', 'build_form_title', 'build_submit_label',
    ];

    /** Link columns (one per button, shared by EN/JA) */
    public const URLS = ['hero_cta1_url', 'hero_cta2_url', 'why_cta_url', 'bridge_cta_url'];

    /** Repeater lists stored as JSON */
    public const JSON_KEYS = ['industries', 'other_solutions', 'bridge_links', 'build_points'];

    public function getFillable()
    {
        $new = [];
        foreach (self::BILINGUAL as $k) {
            $new[] = $k;
            $new[] = $k . '_ja';
        }

        return array_merge($this->fillable, $new, self::URLS, self::JSON_KEYS, ['insights_count']);
    }

    protected $casts = [
        'industries'      => 'array',
        'other_solutions' => 'array',
        'bridge_links'    => 'array',
        'build_points'    => 'array',
    ];

    /** Default content of the redesigned home page */
    public static function defaults(): array
    {
        return [
            // Hero
            'hero_eyebrow'      => '21 YEARS OF INNOVATION, EXCELLENCE & TRUST',
            'hero_eyebrow_ja'   => '21年のイノベーション・卓越性・信頼',
            'hero_highlight'    => 'Software Development',
            'hero_highlight_ja' => 'ソフトウェア開発',
            'hero_cta1_label'    => 'Discuss Your Project',
            'hero_cta1_label_ja' => 'プロジェクトを相談する',
            'hero_cta1_url'      => '#contact',
            'hero_cta2_label'    => 'Explore Our Services',
            'hero_cta2_label_ja' => 'サービスを見る',
            'hero_cta2_url'      => '#services',
            'hero_image_title'    => 'Built on trust. Engineered for impact.',
            'hero_image_title_ja' => '信頼を基盤に、成果をエンジニアリング。',
            'hero_image_sub'      => 'Japan-headquartered technology partner · Since 2005',
            'hero_image_sub_ja'   => '日本発のテクノロジーパートナー · 2005年創業',

            // 01
            'services_label'      => 'WHAT WE DO',
            'services_label_ja'   => '事業内容',
            'services_heading'    => 'Technology services built around your business',
            'services_heading_ja' => 'お客様のビジネスに寄り添うテクノロジーサービス',
            'services_card_cta'    => 'Discuss requirements',
            'services_card_cta_ja' => '要件を相談する',

            // 02
            'industries_label'      => 'WHO WE SERVE',
            'industries_label_ja'   => '対応業界',
            'industries_heading'    => 'Solutions for industry-specific challenges',
            'industries_heading_ja' => '業界特有の課題に応えるソリューション',
            'industries_intro'      => 'Apply enterprise technology to the operational needs of your sector.',
            'industries_intro_ja'   => 'エンタープライズ技術を、各業界の業務ニーズに適用します。',
            'industries' => [
                ['icon' => 'factory',   'title' => 'Manufacturing',            'title_ja' => '製造業',           'description' => 'Quality inspection, workflow automation and legacy systems.',   'description_ja' => '品質検査、ワークフロー自動化、レガシーシステムの刷新。', 'cta_label' => 'Explore use cases', 'cta_label_ja' => '活用事例を見る', 'url' => '/contact'],
                ['icon' => 'car',       'title' => 'Mobility & Transportation', 'title_ja' => 'モビリティ・運輸', 'description' => 'Booking platforms, connected operations and real-time tracking.', 'description_ja' => '予約プラットフォーム、コネクテッド運用、リアルタイム追跡。', 'cta_label' => 'Explore use cases', 'cta_label_ja' => '活用事例を見る', 'url' => '/contact'],
                ['icon' => 'heart',     'title' => 'Healthcare',               'title_ja' => 'ヘルスケア',       'description' => 'Digital care platforms and operational workflows.',              'description_ja' => 'デジタルケアプラットフォームと業務ワークフロー。',       'cta_label' => 'Explore use cases', 'cta_label_ja' => '活用事例を見る', 'url' => '/contact'],
                ['icon' => 'building',  'title' => 'Real Estate',              'title_ja' => '不動産',           'description' => 'Property platforms, CRM and process digitization.',              'description_ja' => '物件プラットフォーム、CRM、業務プロセスのデジタル化。',   'cta_label' => 'Explore use cases', 'cta_label_ja' => '活用事例を見る', 'url' => '/contact'],
            ],

            // 03
            'solutions_label'      => 'PRODUCTS & SOLUTIONS',
            'solutions_label_ja'   => '製品・ソリューション',
            'solutions_heading'    => 'Intelligent platforms. Practical business outcomes.',
            'solutions_heading_ja' => 'インテリジェントなプラットフォームで、実践的な成果を。',
            'solutions_card_cta'    => 'Request a demo',
            'solutions_card_cta_ja' => 'デモを依頼する',
            'other_solutions_label'    => 'Other solutions',
            'other_solutions_label_ja' => 'その他のソリューション',
            'other_solutions' => [
                ['title' => 'Cybersecurity Solutions', 'title_ja' => 'サイバーセキュリティ', 'url' => '/contact'],
                ['title' => 'BRMS Solutions',          'title_ja' => 'BRMSソリューション',   'url' => '/contact'],
                ['title' => 'Custom Solutions',        'title_ja' => 'カスタムソリューション', 'url' => '/contact'],
            ],

            // 04
            'work_label'      => 'OUR WORK',
            'work_label_ja'   => '導入事例',
            'work_heading'    => 'See technology in action',
            'work_heading_ja' => 'テクノロジーの活用事例',
            'work_intro'      => 'Explore selected Indo-Sakura projects across digital platforms and business operations.',
            'work_intro_ja'   => 'デジタルプラットフォームや業務改善における、インドサクラの代表的なプロジェクトをご紹介します。',
            'work_card_cta'    => 'Discuss a similar project',
            'work_card_cta_ja' => '同様のプロジェクトを相談する',

            // 05
            'why_label'      => 'WHY INDO-SAKURA',
            'why_label_ja'   => 'インドサクラが選ばれる理由',
            'why_cta_label'    => 'Explore our company',
            'why_cta_label_ja' => '会社情報を見る',
            'why_cta_url'      => '/corporate-info',

            // 06
            'bridge_label'      => 'JAPAN-INDIA BUSINESS BRIDGE',
            'bridge_label_ja'   => '日印ビジネスブリッジ',
            'bridge_heading'    => 'Build your India presence with confidence.',
            'bridge_heading_ja' => '自信を持ってインド進出を。',
            'bridge_intro'      => 'India Desk helps Japanese companies establish, operate and grow their business and engineering capabilities in India.',
            'bridge_intro_ja'   => 'インドデスクは、日本企業のインドにおける事業・エンジニアリング体制の立ち上げ、運営、拡大を支援します。',
            'bridge_cta_label'    => 'Connect with India Desk',
            'bridge_cta_label_ja' => 'インドデスクに相談する',
            'bridge_cta_url'      => '/india-desks',
            'bridge_links' => [
                ['title' => 'Mini GCC setup',            'title_ja' => 'ミニGCC設立',        'description' => 'Build and scale dedicated teams',        'description_ja' => '専任チームの構築と拡大',       'url' => '/india-desks'],
                ['title' => 'Corporate support',         'title_ja' => 'コーポレートサポート', 'description' => 'Local operational coordination',     'description_ja' => '現地オペレーションの調整',     'url' => '/india-desks'],
                ['title' => 'IT staffing',               'title_ja' => 'ITスタッフィング',    'description' => 'Access skilled engineering talent',    'description_ja' => '優秀なエンジニア人材の確保',   'url' => '/india-desks'],
                ['title' => 'Market expansion & payroll', 'title_ja' => '市場拡大・給与計算',   'description' => 'Support for India operations',         'description_ja' => 'インド事業運営のサポート',     'url' => '/india-desks'],
            ],

            // 07
            'insights_label'      => 'INSIGHTS & RESOURCES',
            'insights_label_ja'   => 'インサイト・リソース',
            'insights_heading'    => 'Ideas for your next technology decision',
            'insights_heading_ja' => '次のテクノロジー判断のためのヒント',
            'insights_intro'      => 'Practical perspectives on enterprise AI, software development and modernization.',
            'insights_intro_ja'   => 'エンタープライズAI、ソフトウェア開発、モダナイゼーションに関する実践的な視点をお届けします。',
            'insights_card_cta'    => 'Visit Indo-Sakura insights',
            'insights_card_cta_ja' => 'インサイトを読む',
            'insights_count'       => 3,

            // 08
            'build_label'      => "LET'S BUILD TOGETHER",
            'build_label_ja'   => 'お問い合わせ',
            'build_heading'    => "Have a technology challenge? Let's talk.",
            'build_heading_ja' => 'テクノロジーの課題をお持ちですか？お気軽にご相談ください。',
            'build_intro'      => 'Tell us what you want to build, modernize or automate. Our team can help you explore the next steps.',
            'build_intro_ja'   => '構築・刷新・自動化したいことをお聞かせください。次のステップを一緒に検討します。',
            'build_form_title'    => 'Tell us about your project',
            'build_form_title_ja' => 'プロジェクトについて教えてください',
            'build_submit_label'    => 'Submit Enquiry',
            'build_submit_label_ja' => '送信する',
            'build_points' => [
                ['text' => 'Discuss your business requirements',      'text_ja' => 'ビジネス要件のご相談'],
                ['text' => 'Explore technology and delivery options', 'text_ja' => '技術・開発体制のご提案'],
                ['text' => 'Connect with our Japan or India team',    'text_ja' => '日本・インドのチームとの連携'],
            ],
        ];
    }
}
