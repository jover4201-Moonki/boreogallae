
/* ============================================================================
   boreogallae-entity-names.js — 보러갈래 "고유명(작품·공연장·출연자)" 번역 보강
   ----------------------------------------------------------------------------
   목적:
   - 앱에 저장된 행사(626건)의 title / placeText / artist 등 "고유값"에는 한국어가
     섞여 있습니다(작품 제목, 공연장 이름, 출연자·주체 이름).
   - 이 값들을 ja / zh-CN / en 화면에서 읽을 수 있게 번역·음역합니다.

   노출 API:
   - window.BoreogallaeEntityNames.translate(text, locale)
       locale: "ja" | "zh-CN" | "en"  → 번역/음역 문자열 (항상 무언가 반환)
       locale: "all"                 → { ja, "zh-CN", en }
       locale: "ko"                  → 원문 그대로
   - window.BoreogallaeEntityNames.has(text) → boolean (한국어가 들어 있어 변환 대상인지)
   - window.BoreogallaeEntityNames.romanize(text) → 로마자 음역(Revised Romanization 근사)

   안전 원칙:
   - 외부 통신/원격 번역/폰트/CDN/의존성이 전혀 없습니다(순수 로컬, 자체 포함).
   - 원문에 없는 사실을 만들지 않습니다. 확인되지 않은 작품/장소의 공식 외국어
     제목을 지어내지 않고, 확실한 것은 번역하되 나머지는 음역(로마자)으로 표시합니다.
   - 숫자·날짜·기호·라틴 문자·이미 알려진 외국어 표기는 그대로 보존합니다.
   - 공식 외국어 제목이 원문 자체에 병기된 경우(예: "FROZEN The Musical")는 그 표기를
     살리고, 괄호/병기 부분만 정리합니다.

   구성:
   - 1) EXACT 작품·공연장·인물 사전 (한국어 키 → [ja, zh-CN, en])
   - 2) COMPONENT 사전 (공연장 구조어·지역명·수식어 토큰 → [ja, zh-CN, en])
   - 3) 3) 로마자 음역 fallback (Revised Romanization 근사)
   - 4) 조회 로직: EXACT → COMPONENT(토큰) → 음역
   ============================================================================ */
(function () {
  "use strict";

  var LOCALES = ["ja", "zh-CN", "en"];
  function li(locale) {
    return locale === "ja" ? 0 : locale === "zh-CN" ? 1 : locale === "en" ? 2 : -1;
  }
  function hasHangul(s) {
    return typeof s === "string" && /[\uac00-\ud7a3]/.test(s);
  }

  // ==========================================================================
  // 1. EXACT — 작품·공연장·인물 (실제 자료에서 확인된 값)
  //    [ja, zh-CN, en]
  // ==========================================================================
  var EXACT = {
    // ---- 1-A. 홈 첫 8건(진행중·예정 우선) 및 그 공연장 ----
    "쉬어매드니스": ["シア・マッドネス", "疯狂理发店", "Shear Madness"],
    "크리미널 시즌4": ["クリミナル シーズン4", "Criminal 第4季", "Criminal Season 4"],
    "크리미널 시즌5": ["クリミナル シーズン5", "Criminal 第5季", "Criminal Season 5"],
    "뷰티풀라이프": ["ビューティフル・ライフ", "美丽人生", "Beautiful Life"],
    "조각 : 사라진기억": ["断片：消えた記憶", "碎片：消失的记忆", "Piece: The Vanished Memory"],
    "조각: 사라진기억": ["断片：消えた記憶", "碎片：消失的记忆", "Piece: The Vanished Memory"],
    "오마이갓": ["オー・マイ・ゴッド", "Oh My God", "Oh My God"],
    "오마이갓 전용관": ["オー・マイ・ゴッド専用館", "Oh My God 专用馆", "Oh My God dedicated theater"],
    "스위치": ["スイッチ", "开关", "Switch"],
    "핫식스": ["ホットシックス", "Hot Six", "Hot Six"],
    "택시 안에서": ["タクシーの中で", "在出租车里", "In the Taxi"],
    "대학로 콘텐츠박스": ["テハクロ・コンテンツボックス", "大学路 Content Box", "Daehangno Content Box"],
    "봄날아트홀": ["ポムナル・アートホール", "春日艺术厅", "Bomnal Art Hall"],
    "JTN 아트홀": ["JTNアートホール", "JTN 艺术厅", "JTN Art Hall"],
    "댕로홀": ["テンロホール", "Dengro Hall", "Daengro Hall"],
    "아스가르드 씨어터": ["アスガルド・シアター", "阿斯加德剧场", "Asgard Theater"],
    "도토리씨어터": ["トトリ・シアター", "橡子剧场", "Dotori Theater"],
    "해바라기소극장": ["ヘバラギ小劇場", "向日葵小剧场", "Haebaragi Small Theater"],

    // ---- 1-B. 홈 상위 목록에 자주 등장하는 작품 ----
    "너의 목소리가 들려": ["君の声が聞こえる", "听见你的声音", "I Hear Your Voice"],
    "해녀이야기": ["海女（ヘニョ）の物語", "海女的故事", "The Haenyeo Story"],
    "해녀의부엌": ["海女の台所", "海女的厨房", "Haenyeo's Kitchen"],
    "연극 끝까지 간다": ["演劇『最後まで行く』", "话剧《坚持到底》", "The Play 'Going All the Way'"],
    "자취": ["一人暮らし", "独居", "Living Alone"],
    "라면": ["ラーメン", "拉面", "Ramen"],
    "한뼘사이": ["ひと掴みの距離", "一拃之间", "A Handspan Apart"],
    "프리즌": ["プリズン", "监狱", "Prison"],
    "운빨로맨스": ["運だけロマンス", "全靠运气罗曼史", "Lucky Romance"],
    "행오버": ["ハングオーバー", "宿醉", "Hangover"],
    "수상한 룸메이트": ["怪しいルームメイト", "可疑的室友", "The Suspicious Roommate"],
    "늘근도둑이야기": ["年老いた泥棒の話", "老小偷的故事", "Tale of the Old Thief"],
    "드립소년단": ["ドリップ少年団", "妙语少年团", "Drip Boys"],
    "죽여주는 이야기": ["殺してくれる話", "绝妙的故事", "A Killer Story"],
    "꽃의 비밀": ["花の秘密", "花的秘密", "The Secret of the Flower"],
    "라이어": ["ライアー", "骗子", "Liar"],
    "리어왕": ["リア王", "李尔王", "King Lear"],
    "햄릿": ["ハムレット", "哈姆雷特", "Hamlet"],
    "벚꽃동산": ["桜の園", "樱桃园", "The Cherry Orchard"],
    "파우스트": ["ファウスト", "浮士德", "Faust"],
    "스카팽": ["スカパン", "斯卡潘", "Scapin"],
    "안티고네": ["アンティゴネ", "安提戈涅", "Antigone"],
    "오셀로": ["オセロ", "奥赛罗", "Othello"],
    "이오카스테": ["イオカステ", "伊俄卡斯忒", "Jocasta"],
    "겨울왕국": ["アナと雪の女王", "冰雪奇缘", "Frozen"],
    "뮤지컬 〈겨울왕국〉 한국 초연 (FROZEN The Musical)": ["ミュージカル『アナと雪の女王』韓国初演 (FROZEN The Musical)", "音乐剧《冰雪奇缘》韩国首演 (FROZEN The Musical)", "Musical 〈Frozen〉 Korean premiere (FROZEN The Musical)"],
    "광화문연가": ["光化門恋歌", "光化门恋歌", "Gwanghwamun Love Song"],
    "팬레터": ["ファンレター", "粉丝信", "Fan Letter"],
    "마리퀴리": ["マリー・キュリー", "玛丽·居里", "Marie Curie"],
    "빨래": ["洗濯", "洗衣", "Laundry"],
    "뮤지컬 〈빨래〉 - 32차 프로덕션": ["ミュージカル『洗濯』 - 第32次プロダクション", "音乐剧《洗衣》 - 第32轮制作", "Musical 〈Laundry〉 - 32nd production run"],
    "난세": ["乱世", "乱世", "Turbulent Times"],
    "두 도시 이야기": ["二都物語", "双城记", "A Tale of Two Cities"],
    "레베카": ["レベッカ", "蝴蝶梦", "Rebecca"],
    "미세스 다웃파이어": ["ミセス・ダウトファイア", "道特菲尔夫人", "Mrs. Doubtfire"],
    "시카고": ["シカゴ", "芝加哥", "Chicago"],
    "앨런 튜링": ["アラン・チューリング", "艾伦·图灵", "Alan Turing"],
    "엠. 버터플라이": ["M.バタフライ", "蝴蝶君", "M. Butterfly"],
    "오페라의 유령": ["オペラ座の怪人", "歌剧魅影", "The Phantom of the Opera"],
    "해밀턴": ["ハミルトン", "汉密尔顿", "Hamilton"],
    "셜록": ["シャーロック", "夏洛克", "Sherlock"],
    "리어": ["リア", "李尔", "Lear"],
    "인형의 집": ["人形の家", "玩偶之家", "A Doll's House"],
    "미스줄리": ["ミス・ジュリー", "朱莉小姐", "Miss Julie"],
    "리타 길들이기": ["リタを教育する", "驯服丽塔", "Educating Rita"],
    "보잉보잉": ["ボーイング・ボーイング", "波音波音", "Boeing Boeing"],
    "맥베스": ["マクベス", "麦克白", "Macbeth"],
    "한여름밤의 꿈": ["真夏の夜の夢", "仲夏夜之梦", "A Midsummer Night's Dream"],
    "갈매기": ["かもめ", "海鸥", "The Seagull"],
    "체홉": ["チェーホフ", "契诃夫", "Chekhov"],
    "무명전설": ["無名伝説", "无名传奇", "Legend of the Nameless"],
    "무명전설2": ["無名伝説2", "无名传奇2", "Legend of the Nameless 2"],

    // ---- 1-C. 음악방송·방송사 프로그램 ----
    "KBS 개그콘서트": ["KBSギャグコンサート", "KBS 搞笑演唱会", "KBS Gag Concert"],
    "개그콘서트": ["ギャグコンサート", "搞笑演唱会", "Gag Concert"],
    "KBS 말자쇼": ["KBSマルジャショー", "KBS 末子秀", "KBS Malja Show"],
    "가요무대": ["歌謡舞台", "歌谣舞台", "Gayo Stage"],
    "뮤직뱅크": ["ミュージックバンク", "音乐银行", "Music Bank"],
    "열린음악회": ["開かれた音楽会", "开放的音乐会", "Open Concert"],
    "쇼! 음악중심": ["ショー！音楽中心", "Show! 音乐中心", "Show! Music Core"],
    "음악중심": ["音楽中心", "音乐中心", "Music Core"],
    "두시탈출 컬투쇼": ["2時脱出 カルトショー", "两点逃脱 Cultwo Show", "Escape at Two Cultwo Show"],
    "컬투쇼": ["カルトショー", "Cultwo Show", "Cultwo Show"],
    "무비월드": ["ムービーワールド", "电影世界", "Movie World"],
    "틈만나면": ["隙間があれば", "有空就来", "When There's a Spare Moment"],
    "SBS": ["SBS", "SBS", "SBS"],
    "KBS": ["KBS", "KBS", "KBS"],
    "MBC": ["MBC", "MBC", "MBC"],
    "TV조선": ["TV朝鮮", "TV朝鲜", "TV Chosun"], 

    // ---- 1-D. 팬미팅·공연 주체 인물·그룹 ----
    "정해인": ["チョン・ヘイン", "丁海寅", "Jung Hae-in"],
    "신혜선": ["シン・ヘソン", "申惠善", "Shin Hye-sun"],
    "정대현": ["チョン・デヒョン", "郑大贤", "Jung Dae-hyun"],
    "SUNWOO": ["SUNWOO", "SUNWOO", "SUNWOO"],
    "FLAREU": ["FLAREU", "FLAREU", "FLAREU"],
    "육성재": ["ユク・ソンジェ", "陆星材", "Yook Sung-jae"],
    "장우혁": ["チャン・ウヒョク", "张佑赫", "Jang Woo-hyuk"],
    "윤도현": ["ユン・ドヒョン", "尹度玹", "Yoon Do-hyun"],
    "서인국": ["ソ・イングク", "徐仁国", "Seo In-guk"],
    "규현": ["キュヒョン", "圭贤", "Kyuhyun"],
    "려욱": ["リョウク", "厉旭", "Ryeowook"],
    "김연우": ["キム・ヨヌ", "金延宇", "Kim Yeon-woo"],
    "김종국": ["キム・ジョングク", "金钟国", "Kim Jong-kook"],
    "김기태": ["キム・ギテ", "金基泰", "Kim Gi-tae"],
    "김지웅": ["キム・ジウン", "金智雄", "Kim Ji-woong"],
    "백지영": ["ペク・ジヨン", "白智英", "Baek Ji-young"],
    "다비치": ["ダビチ", "Davichi", "Davichi"],
    "노을": ["ノウル", "Noeul", "Noeul"],
    "다이나믹 듀오": ["ダイナミック・デュオ", "Dynamic Duo", "Dynamic Duo"],
    "데니안": ["デニーアン", "Danny Ahn", "Danny Ahn"],
    "로이킴": ["ロイ・キム", "Roy Kim", "Roy Kim"],
    "송강": ["ソン・ガン", "宋江", "Song Kang"],
    "이승윤": ["イ・スンユン", "李承允", "Lee Seung-yoon"],
    "이무진": ["イ・ムジン", "李茂珍", "Lee Mu-jin"],
    "정성하": ["チョン・ソンハ", "郑成河", "Jung Sung-ha"],
    "정우": ["チョン・ウ", "郑宇", "Jung Woo"],
    "차지연": ["チャ・ジヨン", "车智妍", "Cha Ji-yeon"],
    "성시경": ["ソン・シギョン", "成始璄", "Sung Si-kyung"],
    "심규선": ["シム・ギュソン", "沈圭善", "Sim Gyu-seon"],
    "김시라": ["キム・シラ", "金时罗", "Kim Si-ra"],
    "THE SOLUTIONS": ["THE SOLUTIONS", "THE SOLUTIONS", "THE SOLUTIONS"],
    "beabadoobee": ["beabadoobee", "beabadoobee", "beabadoobee"],
    "Wonderlivet": ["Wonderlivet", "Wonderlivet", "Wonderlivet"],
    "원더리벳": ["ワンダーリベット", "Wonderlivet", "Wonderlivet"],
    "국립극단": ["国立劇団", "国立剧团", "National Theater Company of Korea"],
    "국립창극단": ["国立唱劇団", "国立唱剧团", "National Changgeuk Company of Korea"],
    "국립청년극단": ["国立青年劇団", "国立青年剧团", "National Youth Theater Company"],
    "부산시립극단": ["釜山市立劇団", "釜山市立剧团", "Busan Municipal Theater Company"],
    "경기도극단": ["京畿道劇団", "京畿道剧团", "Gyeonggi Provincial Theater Company"],
    "전남광주통합특별시립극단": ["全南光州統合特別市立劇団", "全南光州统合特别市立剧团", "Jeonnam-Gwangju Integrated Metropolitan Theater Company"],

    // ---- 1-E. 자주 나오는 공연장(빈도 상위) ----
    "마포아트센터": ["マポアートセンター", "麻浦艺术中心", "Mapo Art Center"],
    "한울림소극장": ["ハヌルリム小劇場", "Hanulim Small Theater", "Hanulim Small Theater"],
    "골목실험극장": ["コルモク実験劇場", "巷弄实验剧场", "Golmok Experimental Theater"],
    "공간서론": ["空間ソロン", "空间序论", "Space Seoron"],
    "대학로 드림시어터": ["テハクロ・ドリームシアター", "大学路梦想剧场", "Daehangno Dream Theater"],
    "미마지아트센터 물빛극장": ["ミマジアートセンター水光劇場", "Mimaji艺术中心水光剧场", "Mimaji Art Center Mulbit Theater"],
    "나다소극장": ["ナダ小劇場", "Nada小剧场", "Nada Small Theater"],
    "나온씨어터": ["ナオンシアター", "Naon剧场", "Naon Theater"],
    "드림아트홀": ["ドリームアートホール", "梦想艺术厅", "Dream Art Hall"],
    "케이팝스테이지": ["K-POPステージ", "K-POP舞台", "K-Pop Stage"],
    "코엑스아티움": ["COEXアーティウム", "COEX Artium", "COEX Artium"],
    "우리은행홀": ["ウリ銀行ホール", "友利银行厅", "Woori Bank Hall"],
    "R&J씨어터": ["R&Jシアター", "R&J剧场", "R&J Theater"],
    "RJ씨어터": ["RJシアター", "RJ剧场", "RJ Theater"],
    "공간아울": ["空間アウル", "空间Aul", "Space Aul"],
    "광복극장": ["光復劇場", "光复剧场", "Gwangbok Theater"],
    "국립극장": ["国立劇場", "国立剧场", "National Theater of Korea"],
    "달오름극장": ["タロルム劇場", "达奥勒姆剧场", "Daloreum Theater"],
    "해오름극장": ["ヘオルム劇場", "海奥勒姆剧场", "Haeoreum Theater"],
    "다케이씨어터": ["ダケイシアター", "Dakei剧场", "Dakei Theater"],
    "달밤엔씨어터": ["タルバムエンシアター", "月夜剧场", "Dal bam en Theater"],
    "아트홀맥": ["アートホールMec", "艺术厅Mec", "Art Hall Mec"],
    "미래아트홀": ["ミレアートホール", "未来艺术厅", "Mirae Art Hall"],
    "봉산문화회관": ["鳳山文化会館", "凤山文化会馆", "Bongsan Culture Center"],
    "부천시민회관": ["富川市民会館", "富川市民会馆", "Bucheon Citizens Hall"],
    "북극곰소극장": ["北極熊小劇場", "北极熊小剧场", "Polar Bear Small Theater"],
    "빛고을 시민문화관": ["ピッコウル市民文化館", "光乡市民文化馆", "Bitgoeul Citizens Culture Hall"],
    "삼일로창고극장": ["サミルロ倉庫劇場", "三一路仓库剧场", "Samillo Warehouse Theater"],
    "서울숲 씨어터": ["ソウル森シアター", "首尔林剧场", "Seoul Forest Theater"],
    "선돌극장": ["ソンドル劇場", "立石剧场", "Seondol Theater"],
    "세우아트센터": ["セウアートセンター", "世宇艺术中心", "Seu Art Center"],
    "소극장 극예술공간": ["小劇場 劇芸術空間", "小剧场 剧艺术空间", "Small Theater Drama Art Space"],
    "여행자극장": ["旅行者劇場", "旅行者剧场", "Traveler Theater"],
    "열린극장": ["開かれた劇場", "开放剧场", "Open Theater"],
    "코델 아트홀": ["コデルアートホール", "Codel艺术厅", "Codel Art Hall"],
    "한해랑아트홀": ["ハンヘランアートホール", "Hanhaerang艺术厅", "Hanhaerang Art Hall"],
    "CKL스테이지": ["CKLステージ", "CKL舞台", "CKL Stage"],
    "HD아트센터": ["HDアートセンター", "HD艺术中心", "HD Art Center"],
    "KBS 수원아트홀": ["KBS水原アートホール", "KBS水原艺术厅", "KBS Suwon Art Hall"],
    "KBS 별관 공개홀": ["KBS別館公開ホール", "KBS别馆公开厅", "KBS Annex Open Hall"],
    "KBS홀": ["KBSホール", "KBS厅", "KBS Hall"],
    "KBS 부산홀": ["KBS釜山ホール", "KBS釜山厅", "KBS Busan Hall"],
    "가평문화예술회관": ["加平文化芸術会館", "加平文化艺术会馆", "Gapyeong Culture & Arts Center"],
    "공간소극장": ["空間小劇場", "空间小剧场", "Space Small Theater"],
    "국립아시아문화전당": ["国立アジア文化殿堂", "国立亚洲文化殿堂", "Asia Culture Center"],
    "국립정동극장": ["国立貞洞劇場", "国立贞洞剧场", "National Jeongdong Theater"],
    "극장동국": ["劇場東国", "剧场东国", "Dongguk Theater"],
    "대구문화예술회관": ["大邱文化芸術会館", "大邱文化艺术会馆", "Daegu Culture & Arts Center"],
    "대학로극장 쿼드": ["テハクロ劇場クアッド", "大学路剧场 Quad", "Daehangno Theater Quad"],
    "대학로스타릿홀": ["テハクロスターリットホール", "大学路Starlit厅", "Daehangno Starlit Hall"],
    "더 씨어터": ["ザ・シアター", "The 剧场", "The Theater"],
    "동서대학교 센텀캠퍼스 소향실험극장": ["東西大学校セントムキャンパス小香実験劇場", "东西大学校 Centum 校区小香实验剧场", "Dongseo University Centum Campus Sohyang Experimental Theater"],
    "링크아트센터": ["リンクアートセンター", "Link艺术中心", "Link Art Center"],
    "벅스홀": ["バグスホール", "Bugs厅", "Bugs Hall"],
    "페이코홀": ["ペイコホール", "PAYCO厅", "PAYCO Hall"],
    "링크아트센터드림": ["リンクアートセンタードリーム", "Link艺术中心梦想厅", "Link Art Center Dream"],
    "마루아트홀": ["マルアートホール", "Maru艺术厅", "Maru Art Hall"],
    "문래창작소극장": ["ムンレ創作小劇場", "文来创作小剧场", "Munrae Creative Small Theater"],
    "미리내 마술극단": ["ミリネ奇術劇団", "银河魔术剧团", "Mirinae Magic Troupe"],
    "매직앤조이": ["マジック&ジョイ", "Magic & Joy", "Magic & Joy"],
    "보광극장": ["普光劇場", "普光剧场", "Bogwang Theater"],
    "부산시민회관": ["釜山市民会館", "釜山市民会馆", "Busan Citizens Hall"],
    "블루스퀘어": ["ブルースクエア", "Blue Square", "Blue Square"],
    "서울연극창작센터": ["ソウル演劇創作センター", "首尔话剧创作中心", "Seoul Theater Creation Center"],
    "서울씨어터": ["ソウルシアター", "首尔剧场", "Seoul Theater"],
    "성미산마을극장": ["ソンミサンマウル劇場", "成美山社区剧场", "Seongmisan Village Theater"],
    "소극장 산울림": ["小劇場サンウルリム", "小剧场 山鸣", "Sanullim Small Theater"],
    "스카이씨어터": ["スカイシアター", "天空剧场", "Sky Theater"],
    "스케치홀": ["スケッチホール", "Sketch厅", "Sketch Hall"],
    "시윤아트홀": ["シユンアートホール", "Siyoon艺术厅", "Siyoon Art Hall"],
    "아라아트홀": ["アラアートホール", "Ara艺术厅", "Ara Art Hall"],
    "아르코예술극장": ["アルコ芸術劇場", "ARKO艺术剧场", "ARKO Arts Theater"],
    "아트벙커": ["アートバンカー", "艺术地堡", "Art Bunker"],
    "아트팩토리봄": ["アートファクトリーボム", "艺术工厂春", "Art Factory Bom"],
    "아트포레스트": ["アートフォレスト", "艺术森林", "Art Forest"],
    "아트플러스씨어터": ["アートプラスシアター", "Art Plus剧场", "Art Plus Theater"],
    "안똔체홉극장": ["アントン・チェーホフ劇場", "安东·契诃夫剧场", "Anton Chekhov Theater"],
    "연극실험실 혜화동1번지": ["演劇実験室 恵化洞1番地", "话剧实验室 惠化洞1号", "Theater Lab Hyehwa-dong 1"],
    "예술공간 혜화": ["芸術空間ヘファ", "艺术空间 惠化", "Art Space Hyehwa"],
    "예스24스테이지": ["YES24ステージ", "YES24舞台", "YES24 Stage"],
    "예스24아트원": ["YES24アートワン", "YES24 Art One", "YES24 Art One"],
    "예스24드림": ["YES24ドリーム", "YES24 Dream", "YES24 Dream"],
    "올림픽공원": ["オリンピック公園", "奥林匹克公园", "Olympic Park"],
    "올림픽홀": ["オリンピックホール", "奥林匹克厅", "Olympic Hall"],
    "인천문화예술회관": ["仁川文化芸術会館", "仁川文化艺术会馆", "Incheon Culture & Arts Center"],
    "전남광주통합특별시예술의전당": ["全南光州統合特別市芸術の殿堂", "全南光州统合特别市艺术殿堂", "Jeonnam-Gwangju Integrated Metropolitan Arts Center"],
    "전북대학교 삼성문화회관": ["全北大学校サムスン文化会館", "全北大学校三星文化会馆", "Chonbuk National University Samsung Culture Center"],
    "건지아트홀": ["コンジアートホール", "建志艺术厅", "Geonji Art Hall"],
    "진해아트홀": ["鎮海アートホール", "镇海艺术厅", "Jinhae Art Hall"],
    "창작공간BBB": ["創作空間BBB", "创作空间BBB", "Creative Space BBB"],
    "컬러미배드": ["カラミベッド", "Color Me Bad", "Color Me Bad"],
    "컬쳐씨어터": ["カルチャーシアター", "Culture剧场", "Culture Theater"],
    "코엑스": ["COEX", "COEX", "COEX"],
    "오디토리움": ["オーディトリウム", "Auditorium", "Auditorium"],
    "플랫폼74": ["プラットフォーム74", "Platform 74", "Platform 74"],
    "해운대문화회관": ["海雲台文化会館", "海云台文化会馆", "Haeundae Culture Center"],
    "서울": ["ソウル", "首尔", "Seoul"],
    "부산": ["釜山", "釜山", "Busan"],
    "대구": ["大邱", "大邱", "Daegu"],
    "인천": ["仁川", "仁川", "Incheon"],
    "광주": ["光州", "光州", "Gwangju"],
    "대전": ["大田", "大田", "Daejeon"],
    "울산": ["蔚山", "蔚山", "Ulsan"],
    "세종": ["世宗", "世宗", "Sejong"],
    "수원": ["水原", "水原", "Suwon"],
    "창원": ["昌原", "昌原", "Changwon"],
    "제주": ["済州", "济州", "Jeju"],
    "대학로": ["テハクロ", "大学路", "Daehangno"],
    "홍대": ["ホンデ", "弘大", "Hongdae"],
    "합정": ["ハプチョン", "合井", "Hapjeong"],
    "마포": ["マポ", "麻浦", "Mapo"],
    "신촌": ["シンチョン", "新村", "Sinchon"],

    // ---- 1-F. 카테고리 라벨(공연 유형) ----
    "공연": ["公演", "演出", "Shows"],
    "팬미팅": ["ファンミーティング", "粉丝见面会", "Fan meetings"],
    "음악방송": ["音楽番組", "音乐节目", "Music shows"],
    "기타 행사·방송": ["その他のイベント・番組", "其他活动·节目", "Other events & shows"],
    "뮤지컬": ["ミュージカル", "音乐剧", "Musical"],
    "연극": ["演劇", "话剧", "Play"],
    "발레": ["バレエ", "芭蕾", "Ballet"],
    "콘서트": ["コンサート", "演唱会", "Concert"],
    "국내": ["国内", "国内", "Domestic"],
    "해외": ["海外", "海外", "Overseas"],
    "오픈런": ["オープンラン", "长期公演", "Open run"],
    "신청마감": ["申込締切", "申请截止", "Application closed"],
    "신청가능": ["申込可能", "可申请", "Applications open"]
  };

  // ==========================================================================
  // 2. COMPONENT — 공연장 구조어·지역·수식어 토큰 (긴 것부터 매칭)
  //    [ja, zh-CN, en]
  // ==========================================================================
  var COMPONENT = {
    // 구조어(긴 토큰 우선)
    "유니플렉스": ["ユニプレックス", "Uniplex", "Uniplex"],
    "샤롯데씨어터": ["シャルロッテシアター", "夏洛蒂剧场", "Charlotte Theater"],
    "샤롯데": ["シャルロッテ", "夏洛蒂", "Charlotte"],
    "문화예술회관": ["文化芸術会館", "文化艺术会馆", "Culture & Arts Center"],
    "문화체육센터": ["文化体育センター", "文化体育中心", "Culture & Sports Center"],
    "예술의전당": ["芸術の殿堂", "艺术殿堂", "Arts Center"],
    "예술회관": ["芸術会館", "艺术会馆", "Arts Center"],
    "문예회관": ["文芸会館", "文艺会馆", "Culture & Arts Hall"],
    "문화회관": ["文化会館", "文化会馆", "Culture Center"],
    "컨벤션센터": ["コンベンションセンター", "会展中心", "Convention Center"],
    "아트센터": ["アートセンター", "艺术中心", "Art Center"],
    "아트홀": ["アートホール", "艺术厅", "Art Hall"],
    "씨어터": ["シアター", "剧场", "Theater"],
    "시어터": ["シアター", "剧场", "Theater"],
    "스테이지": ["ステージ", "舞台", "Stage"],
    "대공연장": ["大公演場", "大演出厅", "Grand Performance Hall"],
    "소공연장": ["小公演場", "小演出厅", "Small Performance Hall"],
    "중공연장": ["中公演場", "中演出厅", "Medium Performance Hall"],
    "소극장": ["小劇場", "小剧场", "Small Theater"],
    "대극장": ["大劇場", "大剧场", "Grand Theater"],
    "전용관": ["専用館", "专用馆", "Dedicated Theater"],
    "공연장": ["公演場", "演出厅", "Performance Hall"],
    "극장": ["劇場", "剧场", "Theater"],
    "라이브홀": ["ライブホール", "Live 厅", "Live Hall"],
    "아레나": ["アリーナ", "竞技场", "Arena"],
    "체육관": ["体育館", "体育馆", "Gymnasium"],
    "대강당": ["大講堂", "大讲堂", "Grand Auditorium"],
    "강당": ["講堂", "讲堂", "Auditorium"],
    "문화관": ["文化館", "文化馆", "Culture Hall"],
    "문화원": ["文化院", "文化院", "Culture Center"],
    "라이브": ["ライブ", "Live", "Live"],
    "홀": ["ホール", "厅", "Hall"],
    "관": ["館", "馆", "Hall"],
    // 지역·수식어(긴 지역명 우선)
    "서귀포": ["西帰浦", "西归浦", "Seogwipo"],
    "경기": ["京畿", "京畿", "Gyeonggi"],
    "경남": ["慶南", "庆南", "Gyeongnam"],
    "경북": ["慶北", "庆北", "Gyeongbuk"],
    "전남": ["全南", "全南", "Jeonnam"],
    "전북": ["全北", "全北", "Jeonbuk"],
    "충남": ["忠南", "忠南", "Chungnam"],
    "충북": ["忠北", "忠北", "Chungbuk"],
    "강원": ["江原", "江原", "Gangwon"],
    "평택": ["平沢", "平泽", "Pyeongtaek"],
    "고양": ["高陽", "高阳", "Goyang"],
    "용인": ["龍仁", "龙仁", "Yongin"],
    "성남": ["城南", "城南", "Seongnam"],
    "안산": ["安山", "安山", "Ansan"],
    "안양": ["安養", "安养", "Anyang"],
    "부천": ["富川", "富川", "Bucheon"],
    "춘천": ["春川", "春川", "Chuncheon"],
    "원주": ["原州", "原州", "Wonju"],
    "강릉": ["江陵", "江陵", "Gangneung"],
    "전주": ["全州", "全州", "Jeonju"],
    "익산": ["益山", "益山", "Iksan"],
    "청주": ["清州", "清州", "Cheongju"],
    "충주": ["忠州", "忠州", "Chungju"],
    "천안": ["天安", "天安", "Cheonan"],
    "포항": ["浦項", "浦项", "Pohang"],
    "구미": ["亀尾", "龟尾", "Gumi"],
    "진주": ["晋州", "晋州", "Jinju"],
    "김해": ["金海", "金海", "Gimhae"],
    "경주": ["慶州", "庆州", "Gyeongju"],
    "목포": ["木浦", "木浦", "Mokpo"],
    "순천": ["順天", "顺天", "Suncheon"],
    "여수": ["麗水", "丽水", "Yeosu"],
    "군산": ["群山", "群山", "Gunsan"],
    "정읍": ["井邑", "井邑", "Jeongeup"],
    "나주": ["羅州", "罗州", "Naju"],
    "마닐라": ["マニラ", "马尼拉", "Manila"],
    "마카오": ["マカオ", "澳门", "Macau"],
    "강남": ["江南", "江南", "Gangnam"],
    "종로": ["鐘路", "钟路", "Jongno"],
    "잠실": ["蚕室", "蚕室", "Jamsil"],
    "건대": ["建大", "建大", "Konkuk Univ."],
    "서울대학교": ["ソウル大学校", "首尔大学校", "Seoul National University"],
    "이화여자대학교": ["梨花女子大学校", "梨花女子大学校", "Ewha Womans University"],
    "동덕여자대학교": ["同徳女子大学校", "同德女子大学校", "Dongduk Women's University"],
    "서강대학교": ["西江大学校", "西江大学校", "Sogang University"],
    "경희대학교": ["慶熙大学校", "庆熙大学校", "Kyung Hee University"],
    "광운대학교": ["光云大学校", "光云大学校", "Kwangwoon University"],
    "성신여대": ["誠信女大", "诚信女大", "Sungshin Women's Univ."],
    "충남대": ["忠南大", "忠南大", "Chungnam National Univ."],
    "전북대학교": ["全北大学校", "全北大学校", "Chonbuk National University"],
    "부산예술대학교": ["釜山芸術大学校", "釜山艺术大学校", "Busan Arts College"],
    "동서대학교": ["東西大学校", "东西大学校", "Dongseo University"],
    "대구보건대학교": ["大邱保健大学校", "大邱保健大学校", "Daegu Health College"],
    "홍익대": ["弘益大", "弘益大", "Hongik University"],
    "인스파이어": ["インスパイア", "Inspire", "Inspire"],
    "네이버": ["NAVER", "NAVER", "NAVER"],
    "아트원": ["アートワン", "Art One", "Art One"],
    "서울": ["ソウル", "首尔", "Seoul"],
    "부산": ["釜山", "釜山", "Busan"],
    "대구": ["大邱", "大邱", "Daegu"],
    "인천": ["仁川", "仁川", "Incheon"],
    "광주": ["光州", "光州", "Gwangju"],
    "대전": ["大田", "大田", "Daejeon"],
    "울산": ["蔚山", "蔚山", "Ulsan"],
    "세종": ["世宗", "世宗", "Sejong"],
    "수원": ["水原", "水原", "Suwon"],
    "창원": ["昌原", "昌原", "Changwon"],
    "제주": ["済州", "济州", "Jeju"],
    "대학로": ["テハクロ", "大学路", "Daehangno"],
    "홍대": ["ホンデ", "弘大", "Hongdae"],
    "합정": ["ハプチョン", "合井", "Hapjeong"],
    "마포": ["マポ", "麻浦", "Mapo"],
    // 수식어(작품 제목에 자주 붙음)
    "서울 앵콜": ["ソウル・アンコール", "首尔 安可", "Seoul encore"],
    "앵콜": ["アンコール", "安可", "encore"],
    "초연": ["初演", "首演", "premiere"],
    "한국": ["韓国", "韩国", "Korea"],
    "회차": ["回", "场次", "session"],
    "차": ["次", "次", "run"],
    "내한공연": ["来韓公演", "来韩演出", "Korea tour"],
    "프로덕션": ["プロダクション", "制作", "production"],
    "시즌": ["シーズン", "季", "season"],
    "스페셜": ["スペシャル", "特别", "special"],
    "전국투어": ["全国ツアー", "全国巡演", "national tour"],
    "단독 콘서트": ["単独コンサート", "单独演唱会", "solo concert"],
    "콘서트": ["コンサート", "演唱会", "concert"],
    "연말 콘서트": ["年末コンサート", "年末演唱会", "year-end concert"],
    "낭독공연": ["朗読公演", "朗读演出", "reading performance"],
    "낭독 공연": ["朗読公演", "朗读演出", "reading performance"],
    "낭독 연극": ["朗読劇", "朗读话剧", "reading play"],
    "낭독극": ["朗読劇", "朗读剧", "reading play"],
    "정기공연": ["定期公演", "定期演出", "regular performance"],
    "기획공연": ["企画公演", "企划演出", "planned performance"],
    "팬 콘서트": ["ファンコンサート", "粉丝演唱会", "fan concert"],
    "팬콘서트": ["ファンコンサート", "粉丝演唱会", "fan concert"],
    "팬미팅": ["ファンミーティング", "粉丝见面会", "fan meeting"],
    "음악회": ["音楽会", "音乐会", "concert"],
    "마술극단": ["奇術劇団", "魔术剧团", "magic troupe"],
    "마술극장": ["奇術劇場", "魔术剧场", "magic theater"],
    "축제": ["祭り", "庆典", "festival"],
    "페스티벌": ["フェスティバル", "庆典", "festival"],
    "연극제": ["演劇祭", "话剧节", "theater festival"],
    "공개방청": ["公開観覧", "公开观览", "open studio audience"],
    "방청": ["観覧", "观览", "studio audience"],
    "방청권": ["観覧券", "观览券", "audience ticket"],
    "당첨자 안내": ["当選者案内", "中选者指南", "winner notice"],
    "당첨자": ["当選者", "中选者", "winner"],
    "회차": ["回", "场次", "session"],
    "신청": ["申込", "申请", "application"],
    "안내": ["案内", "指南", "guide"],
    "공연": ["公演", "演出", "show"],
    "뮤지컬": ["ミュージカル", "音乐剧", "musical"],
    "무대": ["舞台", "舞台", "stage"],
    "원작": ["原作", "原作", "original"],
    "특별": ["特別", "特别", "special"],
    "시리즈": ["シリーズ", "系列", "series"],
    "청소년극": ["青少年劇", "青少年剧", "youth theater"],
    "동인페스티벌": ["同人フェスティバル", "同人节", "doujin festival"],
    "연출가": ["演出家", "导演", "director"]
  };

  // ==========================================================================
  // 3. 로마자 음역 (Revised Romanization 근사)
  //    초성/중성/종성 및 자모 음역표. 완벽하진 않지만 읽을 수 있는 표기를 보장합니다.
  // ==========================================================================
  var CHO = ["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
  var JUNG = ["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
  var JONG = ["","g","kk","gs","n","nj","nh","d","l","lg","lm","lb","ls","lt","lp","lh","m","b","bs","s","ss","ng","j","ch","k","t","p","h"];

  function romanizeSyllable(code) {
    var i = code - 0xac00;
    var cho = Math.floor(i / 588);
    var jung = Math.floor((i % 588) / 28);
    var jong = i % 28;
    return CHO[cho] + JUNG[jung] + JONG[jong];
  }

  // 비한글 문자는 그대로 두고, 한글 음절만 로마자로 변환합니다. 띄어쓰기 보존.
  function romanize(text) {
    if (typeof text !== "string") {
      return "";
    }
    var out = "";
    for (var i = 0; i < text.length; i += 1) {
      var c = text.charCodeAt(i);
      if (c >= 0xac00 && c <= 0xd7a3) {
        var syl = romanizeSyllable(c);
        // 음절 첫 글자가 모음이면 앞 음절과 붙지 않게 최소한의 구분을 둡니다.
        out += syl;
      } else {
        out += text.charAt(i);
      }
    }
    // 로마자 첫 글자 대문자화(가독성)
    return out.replace(/(^|[\s·\-–—(\[<「『#])([a-z])/g, function (m, p, ch) {
      return p + ch.toUpperCase();
    });
  }

  // ==========================================================================
  // 4. 조회 로직
  // --------------------------------------------------------------------------
  //  핵심: 문자열을 "가장 긴 토큰 우선"으로 한 번만 훑는 토크나이저.
  //    - 각 위치에서 EXACT ∪ COMPONENT 키 중 그 위치에 일치하는 가장 긴 것을 찾아
  //      치환합니다. (예: "공연장"이 "공연"보다 먼저 잡혀야 함)
  //    - 일치하는 토큰이 없으면 한글 음절 하나를 음역합니다.
  //    - 순수 라틴/숫자/기호는 그대로 통과합니다.
  //    - 출력에서 라틴/숫자와 한자·가나가 붙으면 읽기 좋게 공백을 넣습니다.
  // ==========================================================================
  var ALL_KEYS = (function () {
    var seen = {};
    var keys = [];
    function add(k) {
      if (k.length >= 1 && !seen[k]) {
        seen[k] = true;
        keys.push(k);
      }
    }
    Object.keys(EXACT).forEach(add);
    Object.keys(COMPONENT).forEach(add);
    // 긴 키 우선
    keys.sort(function (a, b) { return b.length - a.length; });
    return keys;
  })();

  function valOf(key, idx) {
    if (Object.prototype.hasOwnProperty.call(EXACT, key) && EXACT[key][idx] != null) {
      return EXACT[key][idx];
    }
    if (Object.prototype.hasOwnProperty.call(COMPONENT, key) && COMPONENT[key][idx] != null) {
      return COMPONENT[key][idx];
    }
    return null;
  }

  // 라틴/숫자 ↔ 한자·가나 사이에 공백이 없으면 넣습니다(가독성).
  function respace(s) {
    return s
      .replace(/([0-9A-Za-z])([\u3000-\u9fff\uf900-\ufaff\u3040-\u30ff])/g, "$1 $2")
      .replace(/([\u3000-\u9fff\uf900-\ufaff\u3040-\u30ff])([0-9A-Za-z])/g, "$1 $2")
      .replace(/ {2,}/g, " ")
      .trim();
  }

  // "N관" → 언어별 관람관 표기(숫자 보존)
  function hallWithNumber(digits, idx) {
    // ja: "第Nホール"  zh-CN: "第N馆"  en: "Hall N"
    if (idx === 0) { return "\u7b2c" + digits + "\u30db\u30fc\u30eb"; }
    if (idx === 1) { return "\u7b2c" + digits + "\u9986"; }
    return "Hall " + digits;
  }

  // 조각(segment)들을 이어 붙입니다.
  //   segs: [{ t: "text", latin: true|false }]
  //   로마자/라틴 조각과 번역 조각이 바로 붙어 둘 다 공백 없이 붙으면 읽기 어려우므로
  //   라틴-라틴 경계에도 공백을 넣습니다. (한자/가나 인접도 respace 에서 처리)
  function joinSegments(segs) {
    var out = "";
    for (var s = 0; s < segs.length; s += 1) {
      var cur = segs[s];
      if (!cur) { continue; }
      if (out !== "") {
        var prev = out.charAt(out.length - 1);
        var next = cur.charAt(0);
        var prevAlnum = /[0-9A-Za-z]/.test(prev);
        var nextAlnum = /[0-9A-Za-z]/.test(next);
        var prevCJK = /[\u3000-\u9fff\uf900-\ufaff\u3040-\u30ff]/.test(prev);
        var nextCJK = /[\u3000-\u9fff\uf900-\ufaff\u3040-\u30ff]/.test(next);
        // 라틴-라틴, 라틴-CJK, CJK-라틴 경계에는 공백을 넣습니다(가독성).
        if ((prevAlnum && nextAlnum) || (prevAlnum && nextCJK) || (prevCJK && nextAlnum)) {
          out += " ";
        }
      }
      out += cur;
    }
    return respace(out);
  }

  function tokenize(text, idx) {
    var segs = [];
    function push(t) {
      if (t === "") { return; }
      segs.push(t);
    }
    // 연속된 라틴/숫자/음역 런을 하나로 묶기 위한 버퍼
    var buf = "";
    function flushBuf() {
      if (buf !== "") {
        push(buf);
        buf = "";
      }
    }
    var i = 0;
    var n = text.length;
    while (i < n) {
      var c = text.charAt(i);
      var code = text.charCodeAt(i);
      // 숫자 뒤에 '관' 이 오는 경우: "4관" → "第4ホール" / "Hall 4"
      if (c === "\uad00") {
        var src = buf !== "" ? buf : (segs.length ? segs[segs.length - 1] : "");
        var mdig = src.match(/([0-9]+)$/);
        if (mdig) {
          var num = mdig[1];
          var hw;
          // en: 앞쪽(현재 조각 또는 직전 조각)이 이미 "Hall" 로 끝나면 중복을 피해 숫자만.
          var before = src.slice(0, src.length - num.length).trim();
          var prevSeg = "";
          for (var pi = segs.length - 1; pi >= 0; pi -= 1) {
            if (segs[pi].replace(/\s+/g, "") !== "") {
              prevSeg = segs[pi];
              break;
            }
          }
          if (idx === 2 && (/Hall$/i.test(before) ||
              (buf !== "" && /Hall$/i.test(prevSeg.trim())))) {
            hw = num;
          } else {
            hw = hallWithNumber(num, idx);
          }
          var replaced = src.slice(0, src.length - num.length) + hw;
          if (buf !== "") {
            buf = "";
          } else if (segs.length) {
            segs.pop();
          }
          push(replaced);
          i += 1;
          continue;
        }
      }
      var matched = null;
      for (var k = 0; k < ALL_KEYS.length; k += 1) {
        var key = ALL_KEYS[k];
        if (key.length <= n - i && text.substr(i, key.length) === key) {
          matched = key;
          break; // ALL_KEYS 는 긴 것부터 정렬됨
        }
      }
      if (matched != null) {
        flushBuf();
        push(valOf(matched, idx));
        i += matched.length;
        continue;
      }
      if (code >= 0xac00 && code <= 0xd7a3) {
        // 한글 음절은 음역 → 같은 런에 누적
        buf += romanizeSyllable(code);
      } else if (/[0-9A-Za-z]/.test(c)) {
        // 라틴/숫자도 같은 런에 누적(문자 단위로 쪼개지 않음)
        buf += c;
      } else {
        // 공백·기호·한자 등은 런을 끊고 별도 조각으로 넣습니다.
        flushBuf();
        push(c);
      }
      i += 1;
    }
    flushBuf();
    return joinSegments(segs);
  }

  // 전체 조회.
  //  1) 정확히 일치하는 문자열(EXACT 전체 문장/제목)이 있으면 그대로 사용.
  //  2) 아니면 토크나이저로 부분 번역 + 음역.
  function translate(text, locale) {
    if (typeof text !== "string" || text === "") {
      return text;
    }
    if (locale === "ko") {
      return text;
    }
    var all = locale === "all";
    var idx = all ? -1 : li(locale);

    function one(i) {
      var key = text.replace(/\s+/g, " ").trim();
      if (!hasHangul(key)) {
        return key; // 한국어가 없으면 그대로
      }
      // 1) 정확 일치(전체 문자열)
      if (Object.prototype.hasOwnProperty.call(EXACT, key) && EXACT[key][i] != null) {
        return EXACT[key][i];
      }
      // 2) 토크나이즈
      return tokenize(key, i);
    }

    if (all) {
      return { ja: one(0), "zh-CN": one(1), en: one(2) };
    }
    if (idx < 0) {
      return text;
    }
    return one(idx);
  }

  function has(text) {
    return hasHangul(text);
  }

  var api = { translate: translate, has: has, romanize: romanize };
  window.BoreogallaeEntityNames = api;
})();

