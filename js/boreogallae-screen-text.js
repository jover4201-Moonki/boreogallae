
/* ============================================================================
   boreogallae-screen-text.js — 보러갈래 "화면 텍스트" 다국어 보강 (공시·동적 UI)
   ----------------------------------------------------------------------------
   목적:
   - 앱 화면에 동적으로 나타나는 한국어 텍스트 중에서
       1) 기업공시(disclosures) 제목·기업명·분야 등 고유값
       2) 분류/상태/건수/확인시각 등 "동적 UI 조각"
     를 ja / zh-CN / en 화면에서 읽을 수 있게 번역합니다.

   노출 API:
   - window.BoreogallaeScreenText.translate(text, locale)
        locale: "ja" | "zh-CN" | "en"  → 번역 문자열, **커버하지 못하면 null**
        locale: "all"                  → { ja, "zh-CN", en } (미커버 언어는 null)
        locale: "ko" 또는 null         → 원문 그대로
   - window.BoreogallaeScreenText.has(text) → boolean (번역 가능한지)
   - window.BoreogallaeScreenText.locales  → ["ja","zh-CN","en"]

   설계:
   - 공시 제목은 DART 공시명 규칙(정정 태그 + 핵심 공시명 + 부속 괄호/기간)으로
     구성됩니다. 그래서 제목을 통째로 사전에 넣지 않고,
       (1) 접두 태그 사전  [기재정정] / [첨부정정] / [첨부추가] / [발행조건확정]
       (2) "가장 긴 토큰 우선" 재무 모듈 사전 (핵심 공시명 + 괄호 부속어)
       (3) 소수의 정확 일치(EXACT) — 임상시험·바이오 등 문장형 예외
     을 조합해 조립합니다. 숫자·날짜·기간(2026.09)·회차·고유 약어(CTP13, SCD411)는
     그대로 보존합니다.

   안전 원칙:
   - 외부 통신/원격 번역/폰트/CDN/의존성이 전혀 없습니다(순수 로컬, 자체 포함).
   - 원문에 없는 사실을 만들지 않습니다. 재무 용어는 의미로 번역하고, 고유 제품·약어·
     숫자·날짜·URL은 그대로 보존합니다.
   - 커버하지 못한 문자열은 임의로 지어내지 않고 null 을 반환합니다(원문 유지).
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
  function norm(s) {
    return typeof s === "string" ? s.replace(/\s+/g, " ").trim() : "";
  }

  // ==========================================================================
  // 1. 접두 정정 태그  [ja, zh-CN, en]
  // ==========================================================================
  var TAGS = {
    "[기재정정]": ["[記載訂正]", "[记载更正]", "[Corrected] "],
    "[첨부정정]": ["[添付訂正]", "[附件更正]", "[Attachment corrected] "],
    "[첨부추가]": ["[添付追加]", "[附件追加]", "[Attachment added] "],
    "[발행조건확정]": ["[発行条件確定]", "[发行条件确定]", "[Issue terms fixed] "]
  };

  // ==========================================================================
  // 2. 재무 모듈 사전 — 핵심 공시명(코어) + 부속 괄호 모듈 + 정기보고서/기간
  //    "가장 긴 토큰 우선"으로 조립합니다(예: '증권신고서'가 '증권'보다 먼저).
  //    [ja, zh-CN, en]
  // ==========================================================================
  var TERMS = {
    // ---- 정기보고서·감사 ----
    "사업보고서": ["事業報告書", "年度报告", "Annual report"],
    "반기보고서": ["半期報告書", "半年度报告", "Semi-annual report"],
    "분기보고서": ["四半期報告書", "季度报告", "Quarterly report"],
    "감사보고서제출": ["監査報告書の提出", "提交审计报告", "Submission of audit report"],
    "연결재무제표기준영업실적": ["連結財務諸表基準の営業実績", "合并财务报表口径营业业绩", "Operating results on a consolidated basis"],
    "연결재무제표기준영업": ["連結財務諸表基準の営業", "合并财务报表口径营业", "consolidated-basis operating"],
    "(잠정)실적": ["(暫定)実績", "（暂定）业绩", " results (provisional)"],
    "실적": ["実績", "业绩", "results"],
    "영업실적등에대한전망": ["営業実績等の見通し", "营业业绩等展望", "Outlook for operating results, etc."],
    "영업실적": ["営業実績", "营业业绩", "Operating results"],
    "(일반)": ["(一般)", "（一般）", " (general)"],
    "(약식)": ["(簡式)", "（简式）", " (abbreviated)"],
    "(공정공시)": ["(公正公示)", "（公平公示）", " (fair disclosure)"],
    "(기준일)": ["(基準日)", "（基准日）", " (record date)"],
    "영업양도결정": ["営業譲渡の決定", "营业转让决定", "Decision on business transfer"],
    "영업양도": ["営業譲渡", "营业转让", "business transfer"],
    "잠정": ["暫定", "暂定", "provisional"],

    // ---- 실적·공정공시 ----
    "결산실적공시예고": ["決算実績の公示予告", "决算业绩公示预告", "Advance notice of earnings disclosure"],
    "장래사업ㆍ경영계획": ["将来の事業・経営計画", "未来事业·经营计划", "Future business and management plan"],
    "수시공시의무관련사항": ["適時公示義務に関する事項", "适时公示义务相关事项", "Matters related to timely disclosure obligations"],
    "공정공시": ["公正公示", "公平公示", "fair disclosure"],

    // ---- 증권신고서·발행 ----
    "증권신고서": ["証券届出書", "证券申报书", "Securities registration statement"],
    "증권발행실적보고서": ["証券発行実績報告書", "证券发行实绩报告", "Securities issuance result report"],
    "증권발행결과": ["証券発行結果", "证券发行结果", "Securities issuance results"],
    "지분증권": ["持分証券", "股权证券", "equity securities"],
    "채무증권": ["債務証券", "债务证券", "debt securities"],
    "발행조건확정": ["発行条件確定", "发行条件确定", "issue terms fixed"],
    "투자설명서": ["投資説明書", "投资说明书", "Investment prospectus"],
    "소액공모공시서류": ["少額公募公示書類", "小额公募公示文件", "Small-scale offering disclosure documents"],
    "소액공모실적보고서": ["少額公募実績報告書", "小额公募实绩报告", "Small-scale offering result report"],
    "소액공모": ["少額公募", "小额公募", "small-scale offering"],
    "일반공모": ["一般公募", "一般公募", "public offering"],
    "유상증자": ["有償増資", "有偿增资", "rights issue (paid-in capital increase)"],
    "무상증자": ["無償増資", "无偿增资", "bonus issue (free capital increase)"],
    "유무상증자": ["有償・無償増資", "有偿·无偿增资", "paid/free capital increase"],
    "유상증자결정": ["有償増資の決定", "有偿增资决定", "Decision on rights issue"],
    "무상증자결정": ["無償増資の決定", "无偿增资决定", "Decision on bonus issue"],
    "유무상증자결정": ["有償・無償増資の決定", "有偿·无偿增资决定", "Decision on paid/free capital increase"],
    "소송등의제기": ["訴訟等の提起", "诉讼等提起", "Filing of a lawsuit, etc."],
    "영업": ["営業", "营业", "operating"],
    "결정": ["の決定", "决定", "decision"],
    "발행후만기전사채취득": ["発行後の満期前社債取得", "发行后到期前债券取得", "acquisition of bonds before maturity after issuance"],
    "제1회차": ["第1回", "第1次", "1st tranche"],
    "제2회차": ["第2回", "第2次", "2nd tranche"],
    "제3회차": ["第3回", "第3次", "3rd tranche"],
    "제4회차": ["第4回", "第4次", "4th tranche"],
    "제5회차": ["第5回", "第5次", "5th tranche"],
    "CB": ["CB", "CB", "CB"],
    "유상증자또는주식관련사채등의발행결과": ["有償増資または株式関連社債等の発行結果", "有偿增资或股票相关公司债等发行结果", "Result of paid-in capital increase or share-linked bonds issuance"],
    "유상증자또는주식관련사채등의청약결과": ["有償増資または株式関連社債等の申込結果", "有偿增资或股票相关公司债等认购结果", "Subscription result of paid-in capital increase or share-linked bonds"],
    "유상증자신주발행가액": ["有償増資の新株発行価額", "有偿增资的新股发行价格", "Issue price of new shares in rights issue"],
    "유상증자최종발행가액확정": ["有償増資の最終発行価額確定", "有偿增资最终发行价格确定", "Final issue price fixed for rights issue"],
    "주식관련사채": ["株式関連社債", "股票相关公司债", "share-linked bonds"],
    "제3자배정": ["第三者割当", "第三方配售", "third-party allotment"],
    "증권예탁증권": ["証券預託証券", "证券存托凭证", "depositary receipts"],
    "교환사채권발행결정": ["交換社債券の発行決定", "可交换债券发行决定", "Decision to issue exchangeable bonds"],
    "전환사채권발행결정": ["転換社債券の発行決定", "可转换债券发行决定", "Decision to issue convertible bonds"],
    "전환사채": ["転換社債", "可转换债券", "convertible bonds"],
    "해외전환사채포함": ["海外転換社債含む", "含海外可转换债券", "incl. overseas convertible bonds"],
    "신주인수권": ["新株引受権", "新股认购权", "preemptive rights"],
    "전환가액": ["転換価額", "转换价格", "conversion price"],
    "교환가액": ["交換価額", "交换价格", "exchange price"],
    "행사가액": ["行使価額", "行权价格", "exercise price"],
    "전환청구권행사": ["転換請求権の行使", "转换请求权行使", "Exercise of conversion rights"],
    "전환가액의조정": ["転換価額の調整", "转换价格调整", "Adjustment of conversion price"],

    // ---- 주식·지분 변동 ----
    "주식등의대량보유상황보고서": ["株式等の大量保有状況報告書", "股票等大量持有情况报告", "Report on large holdings of shares, etc."],
    "임원ㆍ주요주주특정증권등소유상황보고서": ["役員・主要株主の特定証券等保有状況報告書", "高管·主要股东特定证券等持有情况报告", "Report on holdings of specific securities by executives/major shareholders"],
    "임원ㆍ주요주주특정증권등거래계획보고서": ["役員・主要株主の特定証券等取引計画報告書", "高管·主要股东特定证券等交易计划报告", "Report on trading plans for specific securities by executives/major shareholders"],
    "최대주주등소유주식변동신고서": ["最大株主等の保有株式変動届出書", "最大股东等持股变动申报书", "Filing of changes in shares held by the largest shareholder, etc."],
    "최대주주변경": ["最大株主の変更", "最大股东变更", "Change of largest shareholder"],
    "최대주주변경시": ["最大株主変更時", "最大股东变更时", "upon change of largest shareholder"],
    "주식병합결정": ["株式併合の決定", "股份合并决定", "Decision on reverse stock split"],
    "주식소각결정": ["自己株式の消却決定", "股份注销决定", "Decision on share cancellation"],
    "자기주식취득결정": ["自己株式取得の決定", "自有股份取得决定", "Decision to acquire treasury shares"],
    "자기주식처분결정": ["自己株式処分の決定", "自有股份处置决定", "Decision to dispose of treasury shares"],
    "자기주식취득신탁계약체결결정": ["自己株式取得の信託契約締結決定", "自有股份取得信托合同签订决定", "Decision to sign a trust for treasury share acquisition"],
    "자기주식취득신탁계약해지결정": ["自己株式取得の信託契約解除決定", "自有股份取得信托合同解除决定", "Decision to terminate trust for treasury share acquisition"],
    "자기주식취득결과보고서": ["自己株式取得の結果報告書", "自有股份取得结果报告", "Result report on treasury share acquisition"],
    "자기주식처분결과보고서": ["自己株式処分の結果報告書", "自有股份处置结果报告", "Result report on treasury share disposal"],
    "자기전환사채만기전취득결정": ["自己転換社債の満期前取得決定", "自有可转换债券到期前取得决定", "Decision to acquire own convertible bonds before maturity"],
    "자기전환사채매도결정": ["自己転換社債の売却決定", "自有可转换债券出售决定", "Decision to sell own convertible bonds"],
    "주권관련사채권의취득결정": ["株券関連社債券の取得決定", "股权相关债券取得决定", "Decision to acquire share-linked bonds"],
    "종류주식의보통주식으로전환": ["種類株式の普通株式への転換", "类别股转换为普通股", "Conversion of class shares into common shares"],
    "주주명부폐쇄기간또는기준일설정": ["株主名簿閉鎖期間または基準日の設定", "股东名册停止过户期间或基准日设定", "Setting of the register-closing period or record date"],
    "주주명부폐쇄": ["株主名簿閉鎖", "股东名册停止过户", "register closing"],
    "중간배당을위한주주명부폐쇄결정": ["中間配当のための株主名簿閉鎖決定", "为中期分红的股东名册停止过户决定", "Decision on register closing for interim dividend"],
    "현금ㆍ현물배당결정": ["現金・現物配当の決定", "现金·实物分红决定", "Decision on cash/property dividend"],
    "현금ㆍ현물배당을위한주주명부폐쇄": ["現金・現物配当のための株主名簿閉鎖", "为现金·实物分红的股东名册停止过户", "register closing for cash/property dividend"],

    // ---- 주주총회·지배구조 ----
    "주주총회소집결의": ["株主総会招集の決議", "股东大会召集决议", "Resolution to convene shareholders' meeting"],
    "주주총회소집공고": ["株主総会招集の公告", "股东大会召集公告", "Notice of shareholders' meeting convocation"],
    "정기주주총회결과": ["定時株主総会の結果", "定期股东大会结果", "Results of annual shareholders' meeting"],
    "임시주주총회결과": ["臨時株主総会の結果", "临时股东大会结果", "Results of extraordinary shareholders' meeting"],
    "임시주주총회": ["臨時株主総会", "临时股东大会", "extraordinary shareholders' meeting"],
    "의결권대리행사권유참고서류": ["議決権代理行使勧誘の参考書類", "表决权代理行使劝诱参考文件", "Reference documents for proxy solicitation"],
    "주식매수선택권부여에관한신고": ["ストックオプション付与に関する届出", "股票期权授予相关申报", "Filing on granting stock options"],
    "기업지배구조보고서공시": ["企業統治報告書の公示", "公司治理报告公示", "Corporate governance report disclosure"],
    "대표이사변경": ["代表取締役の変更", "代表董事变更", "Change of representative director"],
    "대표이사(대표집행임원)변경": ["代表取締役(代表執行役)の変更", "代表董事（代表执行董事）变更", "Change of representative director (representative executive officer)"],
    "독립이사의선임ㆍ해임또는중도퇴임에관한신고": ["独立取締役の選任・解任または途中退任に関する届出", "独立董事选任·解任或中途辞任相关申报", "Filing on appointment/removal or early resignation of independent directors"],
    "지주회사의자회사편입": ["持株会社の子会社編入", "控股公司子公司编入", "Subsidiary brought under holding company"],
    "지주회사의자회사탈퇴": ["持株会社の子会社離脱", "控股公司子公司脱退", "Subsidiary removed from holding company"],

    // ---- 주요사항보고서·합병·구조조정 ----
    "투자판단관련주요경영사항": ["投資判断関連の主要経営事項", "投资判断相关主要经营事项", "Key management matters relevant to investment decisions"],
    "주요사항보고서": ["主要事項報告書", "主要事项报告", "Report on material matters"],
    "회사합병결정": ["会社合併の決定", "公司合并决定", "Decision on company merger"],
    "합병등종료보고서": ["合併等の終了報告書", "合并等完成报告", "Completion report on merger, etc."],
    "합병": ["合併", "合并", "merger"],
    "자산양수도": ["資産譲受渡", "资产受让与转让", "asset acquisition and transfer"],
    "출자법인회생절차및파산관련결정": ["出資法人の再生手続及び破産に関する決定", "出资法人重整程序及破产相关决定", "Decision on rehabilitation/bankruptcy of invested entity"],
    "출자법인회생절차및파산관련신청": ["出資法人の再生手続及び破産に関する申請", "出资法人重整程序及破产相关申请", "Filing on rehabilitation/bankruptcy of invested entity"],

    // ---- 자산·출자·거래 ----
    "타법인주식및출자증권취득결정": ["他法人の株式及び出資証券の取得決定", "他公司股票及出资证券取得决定", "Decision to acquire shares/equity securities of another company"],
    "타법인주식및출자증권처분결정": ["他法人の株式及び出資証券の処分決定", "他公司股票及出资证券处置决定", "Decision to dispose of shares/equity securities of another company"],
    "타법인주식및출자증권양수결정": ["他法人の株式及び出資証券の譲受決定", "他公司股票及出资证券受让决定", "Decision to acquire (take over) shares/equity securities of another company"],
    "타법인주식및출자증권양도결정": ["他法人の株式及び出資証券の譲渡決定", "他公司股票及出资证券转让决定", "Decision to transfer shares/equity securities of another company"],
    "유형자산취득결정": ["有形資産の取得決定", "有形资产取得决定", "Decision to acquire tangible assets"],
    "유형자산처분결정": ["有形資産の処分決定", "有形资产处置决定", "Decision to dispose of tangible assets"],
    "유형자산양수결정": ["有形資産の譲受決定", "有形资产受让决定", "Decision to acquire (take over) tangible assets"],
    "신규시설투자등": ["新規設備投資等", "新设施投资等", "New facility investment, etc."],
    "금전대여결정": ["金銭貸与の決定", "金钱借贷决定", "Decision on monetary loan"],
    "단기차입금증가결정": ["短期借入金の増加決定", "短期借款增加决定", "Decision to increase short-term borrowings"],
    "타인에대한채무보증결정": ["他人に対する債務保証の決定", "对他人债务保证决定", "Decision on debt guarantee for others"],
    "타인에대한담보제공결정": ["他人に対する担保提供の決定", "对他人提供担保决定", "Decision to provide collateral for others"],
    "단일판매ㆍ공급계약체결": ["単一販売・供給契約の締結", "单一销售·供应合同签订", "Conclusion of a single sales/supply contract"],
    "단일판매ㆍ공급계약해지": ["単一販売・供給契約の解除", "单一销售·供应合同解除", "Termination of a single sales/supply contract"],
    "동일인등출자계열회사와의상품ㆍ용역거래": ["同一人等同系列出資会社との商品・役務取引", "与同一人等同出资系列公司的商品·劳务交易", "Goods/services transaction with affiliated investee companies of the same person, etc."],
    "동일인등출자계열회사와의상품ㆍ용역거래변경": ["同一人等同系列出資会社との商品・役務取引の変更", "与同一人等同出资系列公司的商品·劳务交易变更", "Change in goods/services transaction with affiliated investee companies"],
    "특수관계인과의내부거래": ["特殊関係人との内部取引", "与特殊关系人的内部交易", "Internal transaction with a related party"],
    "특수관계인에대한출자": ["特殊関係人への出資", "对特殊关系人出资", "Investment in a related party"],
    "특수관계인에대한증여": ["特殊関係人への贈与", "对特殊关系人赠与", "Gift to a related party"],
    "특수관계인에대한자금대여": ["特殊関係人への資金貸与", "对特殊关系人资金借贷", "Loan of funds to a related party"],
    "특수관계인으로부터자금차입": ["特殊関係人からの資金借入", "自特殊关系人资金借入", "Borrowing of funds from a related party"],
    "특수관계인에대한담보제공": ["特殊関係人への担保提供", "对特殊关系人提供担保", "Provision of collateral to a related party"],
    "특수관계인에대한주식의처분": ["特殊関係人への株式の処分", "对特殊关系人处置股票", "Disposal of shares to a related party"],
    "특수관계인에대한부동산임대": ["特殊関係人への不動産賃貸", "对特殊关系人不动产租赁", "Real estate lease to a related party"],
    "특수관계인으로부터자산양수": ["特殊関係人からの資産譲受", "自特殊关系人受让资产", "Acquisition of assets from a related party"],
    "특수관계인으로부터주식의취득": ["特殊関係人からの株式の取得", "自特殊关系人取得股票", "Acquisition of shares from a related party"],
    "특수관계인으로부터채권매수": ["特殊関係人からの債権買取", "自特殊关系人买入债权", "Purchase of receivables from a related party"],
    "특수관계인으로부터기타유가증권매수": ["特殊関係人からのその他有価証券の買取", "自特殊关系人买入其他有价证券", "Purchase of other marketable securities from a related party"],
    "특수관계인과의보험거래": ["特殊関係人との保険取引", "与特殊关系人的保险交易", "Insurance transaction with a related party"],
    "특수관계인과의수익증권거래": ["特殊関係人との受益証券取引", "与特殊关系人的收益证券交易", "Beneficiary certificate transaction with a related party"],
    "특수관계인의유상증자참여": ["特殊関係人の有償増資参加", "特殊关系人参与有偿增资", "Participation of a related party in a rights issue"],

    // ---- 소송·재해·제재 ----
    "소송등의제기ㆍ신청": ["訴訟等の提起・申立て", "诉讼等提起·申请", "Filing of lawsuit, etc."],
    "소송등의판결ㆍ결정": ["訴訟等の判決・決定", "诉讼等判决·裁定", "Judgment/ruling on lawsuit, etc."],
    "일정금액이상의청구": ["一定金額以上の請求", "一定金额以上的请求", "claim exceeding a certain amount"],
    "중대재해발생": ["重大災害の発生", "重大灾害发生", "Occurrence of a serious accident"],
    "횡령ㆍ배임혐의발생": ["横領・背任の疑いの発生", "贪污·背信嫌疑发生", "Occurrence of embezzlement/breach-of-trust suspicion"],
    "횡령ㆍ배임사실확인": ["横領・背任の事実確認", "贪污·背信事实确认", "Confirmation of embezzlement/breach-of-trust facts"],
    "벌금등의부과": ["過料等の賦課", "罚款等征收", "Imposition of fines, etc."],
    "파생상품거래손실발생": ["デリバティブ取引の損失発生", "衍生品交易损失发生", "Occurrence of derivative trading losses"],
    "영업정지": ["営業停止", "营业停止", "Business suspension"],
    "생산중단": ["生産中断", "生产中断", "Production suspension"],
    "생산재개": ["生産再開", "生产恢复", "Production resumption"],
    "불성실공시법인지정": ["不誠実公示法人の指定", "不诚信公示法人指定", "Designation as a non-compliant disclosure corporation"],
    "불성실공시법인지정예고": ["不誠実公示法人指定の予告", "不诚信公示法人指定预告", "Advance notice of designation as a non-compliant disclosure corporation"],
    "매매거래정지및정지해제": ["売買取引の停止及び停止解除", "买卖交易停止及停止解除", "Trading suspension and lifting of suspension"],
    "중요내용공시": ["重要内容の公示", "重要内容公示", "Material content disclosure"],

    // ---- 시장 안내·조회·해명 ----
    "기타시장안내": ["その他市場案内", "其他市场指引", "Other market guidance"],
    "기타안내사항": ["その他案内事項", "其他告知事项", "Other notices"],
    "기타주요경영사항": ["その他主要経営事項", "其他主要经营事项", "Other key management matters"],
    "기타경영사항": ["その他経営事項", "其他经营事项", "Other management matters"],
    "조회공시요구": ["照会公示要求", "查询公示要求", "Request for inquiry disclosure"],
    "조회공시요구에대한답변": ["照会公示要求への回答", "对查询公示要求的答复", "Reply to request for inquiry disclosure"],
    "풍문또는보도": ["風聞または報道", "传闻或报道", "rumor or press report"],
    "풍문또는보도에대한해명": ["風聞または報道に対する釈明", "对传闻或报道的澄清", "Clarification on a rumor or press report"],
    "현저한시황변동": ["著しい市況変動", "显著的市况变动", "notable market fluctuation"],
    "중요공시대상없음": ["重要公示対象なし", "无重要公示事项", "no material disclosure required"],
    "미확정": ["未確定", "未确定", "undetermined"],
    "효력발생안내": ["効力発生の案内", "效力发生告知", "Notice of effectiveness"],
    "제출": ["提出", "提交", "submitted"],

    // ---- 대규모기업집단·기타 공시 ----
    "대규모기업집단현황공시": ["大規模企業集団の現況公示", "大型企业集团现况公示", "Large business group status disclosure"],
    "분기별공시": ["四半期別公示", "按季度公示", "quarterly disclosure"],
    "연1회공시및1/4분기용": ["年1回公示及び第1四半期用", "每年一次公示及第一季度用", "annual disclosure and Q1 version"],
    "연1회": ["年1回", "每年一次", "annual"],
    "개별회사용": ["個別会社用", "个别公司用", "for individual companies"],
    "개별회사": ["個別会社", "个别公司", "individual company"],
    "대표회사용": ["代表会社用", "代表公司用", "for the representative company"],
    "대표회사": ["代表会社", "代表公司", "representative company"],
    "동일인용": ["同一人用", "同一人用", "for the same person"],
    "절차": ["手続", "程序", "procedure"],
    "운영현황": ["運用状況", "运营情况", "operating status"],
    "지속가능경영보고서등관련사항": ["持続可能経営報告書等相关事項", "可持续经营报告等相关事项", "Matters related to the sustainability report, etc."],
    "공정거래자율준수프로그램운영현황": ["公正取引自主遵守プログラムの運用状況", "公平交易自律遵守程序运营情况", "Status of the fair-trade compliance program"],
    "기업가치제고계획": ["企業価値向上計画", "企业价值提升计划", "Corporate value enhancement plan"],
    "기업가치제고계획예고": ["企業価値向上計画の予告", "企业价值提升计划预告", "Advance notice of corporate value enhancement plan"],
    "기업설명회(IR)개최": ["企業説明会(IR)の開催", "企业说明会(IR)召开", "Holding of an investor relations (IR) event"],
    "기업설명회개최": ["企業説明会の開催", "企业说明会召开", "Holding of a corporate briefing session"],
    "정보보호현황": ["情報保護の状況", "信息保护情况", "Information security status"],
    "신탁계약에의한취득상황보고서": ["信託契約による取得状況報告書", "依据信托合同的取得情况报告", "Report on acquisition status under a trust agreement"],
    "신탁계약해지결과보고서": ["信託契約解除の結果報告書", "信托合同解除结果报告", "Result report on termination of a trust agreement"],
    "약관에의한금융거래시계열금융회사의거래상대방의공시": ["約款による金融取引時の系列金融会社の取引相手方の公示", "依据条款进行金融交易时系列金融公司交易对方的公示", "Disclosure of counterparty of affiliated financial company in terms-based financial transactions"],
    "계열금융회사를거래상대방으로한단기금융상품거래의분기별공시": ["系列金融会社を取引相手方とする短期金融商品取引の四半期別公示", "以系列金融公司为交易对方的短期金融商品交易的按季度公示", "Quarterly disclosure of short-term financial instrument transactions with an affiliated financial company"],
    "지급수단별ㆍ지급기간별지급금액및분쟁조정기구에관한사항": ["支払手段別・支払期間別の支払金額及び紛争調整機関に関する事項", "按支付手段·支付期间的支付金额及纠纷调解机构相关事项", "Matters on payment amounts by payment method/period and dispute mediation bodies"],
    "매출액또는손익구조30%": ["売上高または損益構造30%", "销售额或损益结构30%", "Sales or profit/loss structure 30%"],
    "이상변동": ["以上の変動", "以上的变动", "or more change"],
    "대규모법인은15%": ["大規模法人は15%", "大型法人为15%", "15% for large corporations"],

    // ---- 자회사·종속회사 부속 괄호(공통) ----
    "자회사의 주요경영사항": ["子会社の主要経営事項", "子公司主要经营事项", "key management matter of the subsidiary"],
    "종속회사의주요경영사항": ["従属会社の主要経営事項", "附属公司主要经营事项", "key management matter of the affiliated company"],
    "자율공시": ["任意公示", "自主公示", "voluntary disclosure"],
    "안내공시": ["案内公示", "告知公示", "informational disclosure"],

    // ---- 보고서 기간 표기 (숫자 보존) ----
    "정정": ["訂正", "更正", "correction"],
    "철회": ["撤回", "撤回", "withdrawal"],
    "약식": ["簡式", "简式", "abbreviated"],

    // ---- 바이오·임상 관련 모듈(괄호 내부 공통어) ----
    "임상시험계획승인신청등결정": ["臨床試験計画の承認申請等の決定", "临床试验计划批准申请等决定", "Decision on approval application for a clinical trial plan, etc."],
    "임상시험계획승인신청": ["臨床試験計画の承認申請", "临床试验计划批准申请", "Application for approval of a clinical trial plan"],
    "임상시험계획자진취하등": ["臨床試験計画の自発的取下げ等", "临床试验计划自愿撤回等", "Voluntary withdrawal of a clinical trial plan, etc."],
    "임상시험계획서": ["臨床試験計画書", "临床试验计划书", "clinical trial protocol"],
    "임상시험": ["臨床試験", "临床试验", "clinical trial"],
    "제1상": ["第1相", "第1期", "Phase 1"],
    "제2상": ["第2相", "第2期", "Phase 2"],
    "제2b/3상": ["第2b/3相", "第2b/3期", "Phase 2b/3"],
    "제3상": ["第3相", "第3期", "Phase 3"],
    "3상": ["3相", "3期", "Phase 3"],
    "1상": ["1相", "1期", "Phase 1"],
    "조기종료": ["早期終了", "提前终止", "early termination"],
    "품목허가": ["品目許可", "品目许可", "product approval"],
    "승인": ["承認", "批准", "approval"],
    "신청": ["申請", "申请", "application"],
    "변경신청": ["変更申請", "变更申请", "application for amendment"],
    "변경승인": ["変更承認", "变更批准", "approval of amendment"],
    "만료": ["満了", "到期", "expiration"],
    "바이오시밀러": ["バイオシミラー", "生物类似药", "biosimilar"],
    "적응증": ["適応症", "适应症", "indication"],
    "치료제": ["治療薬", "治疗药", "therapeutic agent"],
    "소아": ["小児", "儿童", "pediatric"],
    "류마티스 관절염": ["関節リウマチ", "类风湿关节炎", "rheumatoid arthritis"],
    "과민성 방광": ["過活動膀胱", "膀胱过度活动症", "overactive bladder"],
    "불면증": ["不眠症", "失眠症", "insomnia"],
    "당뇨병": ["糖尿病", "糖尿病", "diabetes"],
    "급만성위염": ["急性・慢性胃炎", "急慢性胃炎", "acute and chronic gastritis"],
    "진행성 핵상 마비": ["進行性核上性麻痺", "进行性核上性麻痹", "progressive supranuclear palsy"],
    "독점판매권": ["独占販売権", "独家销售权", "exclusive sales rights"],
    "공급계약": ["供給契約", "供应合同", "supply agreement"],
    "주성분": ["主成分", "主要成分", "active ingredient"],
    "제형": ["剤形", "剂型", "formulation"],
    "피하주사": ["皮下注射", "皮下注射", "subcutaneous injection"],
    "항체": ["抗体", "抗体", "antibody"],
    "특허권취득": ["特許権の取得", "专利权取得", "acquisition of a patent"],
    "증설 투자": ["増設投資", "扩建投资", "capacity expansion investment"],
    "채무보증 제공": ["債務保証の提供", "债务保证提供", "provision of a debt guarantee"],
    "유가증권시장 상장공시위원회 심의결과 및 상장유지 결정 안내": ["有価証券市場の上場公示委員会の審議結果及び上場維持の決定案内", "有价证券市场上市公示委员会的审议结果及维持上市决定告知", "Results of the KRX listing disclosure committee review and the decision to maintain listing"],
    "개선계획 이행 여부 심의 요청": ["改善計画の履行有無の審議要請", "改善计划履行与否的审议请求", "request for review of the implementation of the improvement plan"],
    "기업심사위원회 속행 결정 안내": ["企業審査委員会の続行決定案内", "企业审查委员会续行决定告知", "notice of the corporate review committee's decision to continue"],
    "상장적격성 실질심사 사유 추가 관련 안내": ["上場適格性の実質審査事由の追加に関する案内", "上市适格性实质审查事由追加相关告知", "notice on additional grounds for substantial review of listing eligibility"],
    "중대재해 발생 제외 판정 및 종결 알림": ["重大災害発生除外の判定及び終結のお知らせ", "重大灾害发生排除判定及终结通知", "ruling of exclusion from a serious accident and notification of closure"],
    "주식병합결정 철회": ["株式併合決定の撤回", "股份合并决定撤回", "withdrawal of the reverse stock split decision"],
    "전환사채주식전환 및 주권상장금지등-취하": ["転換社債の株式転換及び株券上場禁止等-取下げ", "可转债转股及禁止股票上市等-撤回", "conversion of CB into shares and prohibition of listing, etc. - withdrawal"],
    "2025년 이행현황": ["2025年の履行状況", "2025年履行情况", "2025 implementation status"],
    "2026년": ["2026年", "2026年", "2026"],
    "기업가치 제고 계획": ["企業価値向上計画", "企业价值提升计划", "corporate value enhancement plan"],
    "개발 전략 변경에 따른": ["開発戦略変更に伴う", "因开发战略变更", "due to a change in development strategy"],
    "시험 계획": ["試験計画", "试验计划", "trial plan"],
    "시험계획": ["試験計画", "试验计划", "trial plan"],
    "승인 만료": ["承認満了", "批准到期", "approval expiration"],
    "유럽": ["欧州", "欧洲", "Europe"],
    "미국": ["米国", "美国", "US"],
    "한국": ["韓国", "韩国", "Korea"],
    "캐나다": ["カナダ", "加拿大", "Canada"],
    "일본": ["日本", "日本", "Japan"],
    "중동": ["中東", "中东", "Middle East"],
    "개 국가": ["カ国", "个国家", " countries"],
    "추가 계약": ["追加契約", "追加合同", "additional contract"],
    "계약 체결": ["契約締結", "合同签订", "contract conclusion"],
    "계약 해지": ["契約解除", "合同解除", "contract termination"],
    "장기 지속형": ["長期持続型", "长效型", "long-acting"],
    "반감기 연장 기술이 적용된": ["半減期延長技術を適用した", "采用半衰期延长技术的", "featuring half-life extension technology"],
    "항APRIL 항체": ["抗APRIL抗体", "抗APRIL抗体", "anti-APRIL antibody"],
    "Licensein": ["Licensein", "Licensein", "License-in"],
    "급만성위염 치료제": ["急性・慢性胃炎治療薬", "急慢性胃炎治疗药", "acute/chronic gastritis therapeutic agent"],
    "제2형 당뇨병 치료 복합제": ["2型糖尿病治療の配合剤", "2型糖尿病治疗复方制剂", "type 2 diabetes combination therapy"],
    "스티렌큐정": ["スティレンQ錠", "斯泰伦Q片", "Stilen-Q tablet"],
    "슈가엠파정": ["シュガエムパ錠", "舒加恩帕片", "Sugaempa tablet"],
    "과민성 방광 치료제": ["過活動膀胱治療薬", "膀胱过度活动症治疗药", "overactive bladder therapeutic agent"],
    "불면증 환자의 단기치료제": ["不眠症患者の短期治療薬", "失眠症患者的短期治疗药", "short-term therapy for insomnia patients"],
    "진행성 핵상 마비 치료제": ["進行性核上性麻痺治療薬", "进行性核上性麻痹治疗药", "progressive supranuclear palsy therapeutic agent"],
    "황반변성치료제": ["加齢黄斑変性治療薬", "黄斑变性治疗药", "macular degeneration therapeutic agent"],
    "국내": ["国内", "国内", "domestic"],
    "제1형 당뇨병 환자를 대상으로 정상혈당 클램프 조건 및 식이 섭취 후, 경구용 인슐린": ["1型糖尿病患者を対象に、正常血糖クランプ条件及び食事摂取後の経口インスリン", "以1型糖尿病患者为对象，在正常血糖钳夹条件及进食后的口服胰岛素", "oral insulin in type 1 diabetes patients under normal-glycemia clamp conditions and after food intake"],
    "과 피하 투여 인슐린 간의 상대적 생체이용률, 상대적 생물학적 효력 및 음식 영향 평가를 위한": ["と皮下投与インスリンとの相対的バイオアベイラビリティ、相対的生物学的効力及び食事の影響評価のための", "与皮下注射胰岛素之间的相对生物利用度、相对生物效价及食物影响评估的", " and subcutaneous insulin, for evaluating relative bioavailability, relative biological potency, and food effects"],
    "임상": ["臨床", "临床", "clinical"],
    "의": ["の", "的", "'s "],
    "및": ["及び", "及", " and "],
    "체결": ["締結", "签订", "conclusion"],
    "해지": ["解除", "解除", "termination"],
    "자진취하": ["自発的取下げ", "自愿撤回", "voluntary withdrawal"],
    "짐펜트라": ["ジムペントラ", "吉姆彭特拉", "Zympentra"],
    "다잘렉스": ["ダザレックス", "达雷妥尤", "Darzalex"],
    "키트루다": ["キイトルーダ", "可瑞达", "Keytruda"],
    "허쥬마": ["ハーセプチン", "赫赛汀", "Herzuma"],
    "램시마": ["レムシマ", "雷米卡", "Remsima"],
    "코센틱스": ["コセンティクス", "科森提克斯", "Cosentyx"],
    "아일리아": ["アイリーア", "艾力雅", "Eylea"],
    "라투다정": ["ラツーダ錠", "拉图达片", "Latuda tablet"],
    "SC": ["SC", "SC", "SC"],
    "환자": ["患者", "患者", "patients"],
    "대여기간": ["貸与期間", "借贷期间", "loan period"],
    "연장": ["延長", "延长", "extension"],
    "해외증권시장주권등상장": ["海外証券市場の株券等上場", "海外证券市场股票等上市", "Listing of shares, etc. on an overseas securities market"],
    "해외증권시장주권등상장결정": ["海外証券市場の株券等上場の決定", "海外证券市场股票等上市决定", "Decision on listing shares, etc. on an overseas securities market"],
    "건": ["の件", "事项", " matter"],
    "발행": ["発行", "发行", "issuance"],
    "증자": ["増資", "增资", "capital increase"],
    "조정": ["調整", "调整", "adjustment"],
    "에대한답변": ["に対する回答", "的答复", " reply"],
    "서": ["書", "书", ""],
    "중간": ["中間", "中期", "interim"],
    "분기": ["四半期", "季度", "quarterly"],
    "배당을위한": ["配当のための", "为分红的", " for dividend"],
    "분기배당": ["四半期配当", "季度分红", "quarterly dividend"],
    "추가": ["追加", "追加", "additional"],
    "계획": ["計画", "计划", "plan"],
    "궤양성": ["潰瘍性", "溃疡性", "ulcerative"],
    "대장염": ["大腸炎", "结肠炎", "colitis"],
    "크론병": ["クローン病", "克罗恩病", "Crohn's disease"],
    "중간배당을위한주주명부폐쇄": ["中間配当のための株主名簿閉鎖", "为中期分红的股东名册停止过户", "register closing for interim dividend"]
  };

  // ==========================================================================
  // 3. 기업명 사전 — 수집된 72개 기업 (실제 자료에서 확인된 값)
  //    회사명은 공식 영문 표기가 다수 존재하므로 널리 쓰이는 표기를 사용합니다.
  //    [ja, zh-CN, en]
  // ==========================================================================
  var COMPANIES = {
    "삼성전자": ["サムスン電子", "三星电子", "Samsung Electronics"],
    "셀트리온": ["セルトリオン", "赛尔群", "Celltrion"],
    "현대건설": ["現代建設", "现代建设", "Hyundai E&C"],
    "SK하이닉스": ["SKハイニックス", "SK海力士", "SK hynix"],
    "현대차": ["現代自動車", "现代汽车", "Hyundai Motor"],
    "한솔테크닉스": ["ハンソルテクニクス", "Hansol Technics", "Hansol Technics"],
    "동아쏘시오홀딩스": ["東亜ソシオホールディングス", "东亚社交控股", "Dong-A Socio Holdings"],
    "GS건설": ["GS建設", "GS建设", "GS E&C"],
    "기아": ["起亜自動車", "起亚汽车", "Kia"],
    "포스코퓨처엠": ["ポスコフューチャーエム", "浦项Future M", "POSCO Future M"],
    "가온전선": ["カオン電線", "Gaon电缆", "Gaon Cable"],
    "신성이엔지": ["シンソンエンジ", "新星ENG", "Shinsung E&G"],
    "두산에너빌리티": ["斗山エナビリティ", "斗山Enerbility", "Doosan Enerbility"],
    "대원전선": ["大元電線", "大元电缆", "Daewon Cable"],
    "미래산업": ["ミレ産業", "未来产业", "Mirae Industry"],
    "LS": ["LS", "LS", "LS"],
    "두산": ["斗山", "斗山", "Doosan"],
    "LS ELECTRIC": ["LS ELECTRIC", "LS ELECTRIC", "LS ELECTRIC"],
    "대한전선": ["大韓電線", "大韩电缆", "Taihan Cable & Solution"],
    "LG이노텍": ["LGイノテック", "LG伊诺特", "LG Innotek"],
    "삼성SDI": ["サムスンSDI", "三星SDI", "Samsung SDI"],
    "DB하이텍": ["DBハイテック", "DB HiTek", "DB HiTek"],
    "유한양행": ["柳韓洋行", "柳韩洋行", "Yuhan Corporation"],
    "한독": ["ハンドク", "韩独", "Handok"],
    "대동": ["大東", "大同", "Daedong"],
    "한국전력": ["韓国電力", "韩国电力", "KEPCO"],
    "한전기술": ["韓国電力技術", "韩国电力技术", "KEPCO E&C"],
    "에스에이엠티": ["SAMT", "SAMT", "SAMT"],
    "에프에스티": ["FST", "FST", "FST"],
    "프레스티지바이오로직스": ["プレステージバイオロジクス", "Prestige Biologics", "Prestige Biologics"],
    "한솔아이원스": ["ハンソルアイワンズ", "Hansol I Ones", "Hansol I Ones"],
    "원익IPS": ["ウォニクIPS", "Wonik IPS", "Wonik IPS"],
    "이수페타시스": ["イスぺタシス", "梨树Petasis", "ISU Petasys"],
    "국제약품": ["国際薬品", "国际药品", "Kukje Pharma"],
    "오늘이엔엠": ["オヌルENM", "今日ENM", "Today ENM"],
    "동성제약": ["東星製薬", "东星制药", "Dongsung Pharma"],
    "디아이": ["ディーアイ", "DI", "DI"],
    "삼천당제약": ["三千堂製薬", "三千堂制药", "Samchundang Pharm"],
    "선도전기": ["先導電気", "先导电气", "Seondo Electric"],
    "티엑스알로보틱스": ["TXRロボティクス", "TXR Robotics", "TXR Robotics"],
    "파미셀": ["パミセル", "Pharmicell", "Pharmicell"],
    "삼일제약": ["三一製薬", "三一制药", "Samil Pharm"],
    "코리아써키트": ["コリアサーキット", "Korea Circuit", "Korea Circuit"],
    "JW중외제약": ["JW中外製薬", "JW中外制药", "JW Pharmaceutical"],
    "코스모신소재": ["コスモ新素材", "高丽新素材", "Cosmo Advanced Materials"],
    "롯데정밀화학": ["ロッテ精密化学", "乐天精密化学", "Lotte Fine Chemical"],
    "휴림로봇": ["ヒュリムロボット", "Hyulim Robot", "Hyulim Robot"],
    "동진쎄미켐": ["東進セミケム", "东进世美肯", "Dongjin Semichem"],
    "부광약품": ["富光薬品", "富光药品", "Bukwang Pharmaceutical"],
    "삼익THK": ["サムイクTHK", "三益THK", "Samick THK"],
    "우신시스템": ["ウシンシステム", "宇信系统", "Woojin Systems"],
    "삼미금속": ["三美金属", "三美金属", "Sammi Metal"],
    "삼성제약": ["サムスン製薬", "三星制药", "Samsung Pharmaceutical"],
    "테스": ["テス", "泰斯", "TES"],
    "DI동일": ["DI東一", "DI东一", "DI Dongil"],
    "알루코": ["アルコ", "Aluko", "Aluko"],
    "유유제약": ["柳柳製薬", "柳柳制药", "Yuyu Pharma"],
    "동화약품": ["東和薬品", "东和药品", "Dongwha Pharm"],
    "삼화콘덴서": ["三和コンデンサ", "三和电容器", "Samwha Capacitor"],
    "피에스텍": ["ピーエステック", "PSTEC", "PSTEC"],
    "보성파워텍": ["ポソンパワーテック", "宝城Powertech", "Bosung Powertech"],
    "안국약품": ["安国薬品", "安国药品", "Ahn-Gook Pharmaceutical"],
    "제이티": ["ジェイティ", "JT", "JT"],
    "SP삼화": ["SP三和", "SP三和", "SP Samwha"],
    "광무": ["光武", "光武", "Kwangmu"],
    "레인보우로보틱스": ["レインボーロボティクス", "Rainbow Robotics", "Rainbow Robotics"],
    "신신제약": ["新信製薬", "新信制药", "Shin Shin Pharm"],
    "제룡전기": ["製龍電気", "制龙电气", "Jeryong Electric"],
    "파워로직스": ["パワーロジックス", "Power Logics", "Power Logics"],
    "피앤에스로보틱스": ["P&Sロボティクス", "P&S Robotics", "P&S Robotics"],
    "한신기계": ["韓信機械", "韩信机械", "Hanshin Machinery"],
    "퍼스텍": ["パステック", "Perspectec", "Perspectec"]
  };

  // ==========================================================================
  // 4. 분야(소분류) 사전 — 공시 8개 분야
  // ==========================================================================
  var SECTORS = {
    "반도체": ["半導体", "半导体", "Semiconductors"],
    "전력": ["電力", "电力", "Power"],
    "전선": ["電線", "电线", "Cables"],
    "바이오": ["バイオ", "生物", "Bio"],
    "제약": ["製薬", "制药", "Pharmaceuticals"],
    "원자력": ["原子力", "核能", "Nuclear"],
    "건설": ["建設", "建设", "Construction"],
    "조선": ["造船", "造船", "Shipbuilding"],
    "로봇": ["ロボット", "机器人", "Robotics"],
    "2차전지": ["二次電池", "二次电池", "Rechargeable batteries"],
    "ESS": ["ESS", "ESS", "ESS"]
  };

  // ==========================================================================
  // 5. 동적 UI 조각 — 정확 일치(EXACT)
  //    런타임에 그대로 나타나는 짧은 상태/라벨/문구.
  //    [ja, zh-CN, en]
  // ==========================================================================
  var UI_EXACT = {
    // 상태·확인
    "진행중": ["開催中", "进行中", "Ongoing"],
    "예정": ["予定", "即将举行", "Upcoming"],
    "미확인": ["未確認", "未确认", "Unconfirmed"],
    "최근 종료": ["最近終了", "最近结束", "Recently ended"],
    "진행중·예정": ["開催中・予定", "进行中·即将举行", "Ongoing & upcoming"],
    "전체 상태": ["全体の状態", "全部状态", "All statuses"],
    "전체": ["全体", "全部", "All"],
    "확인 완료": ["確認完了", "确认完成", "Check complete"],
    "확인 실패": ["確認失敗", "确认失败", "Check failed"],
    "일부 확인": ["一部確認", "部分确认", "Partially checked"],
    "아직 확인 전": ["まだ未確認", "尚未确认", "Not yet checked"],
    "없음": ["なし", "无", "None"],
    "기타": ["その他", "其他", "Other"],
    "회차": ["回", "场次", "Session"],
    "회차 모집": ["回の募集", "场次招募", "Session recruitment"],
    "회차 모집/행사": ["回の募集/行事", "场次招募/活动", "Session recruitment/event"],
    "회차별": ["回別", "按场次", "By session"],
    "회차별 모집": ["回別の募集", "按场次招募", "Recruitment by session"],
    "회차별 모집: 미확인(0건)": ["回別の募集: 未確認(0件)", "按场次招募：未确认（0条）", "Recruitment by session: unconfirmed (0)"],
    "미확인 · 0건": ["未確認・0件", "未确认·0条", "Unconfirmed · 0"],

    // 공시 상태 문구
    "아직 공시를 확인하지 않았습니다.": ["まだ公示を確認していません。", "尚未确认公示。", "Disclosures have not yet been checked."],
    "일부 기업·분야만 확인했습니다.": ["一部の企業・分野のみ確認しました。", "仅确认了部分企业·领域。", "Only some companies/fields have been checked."],
    "공시 확인을 완료했습니다.": ["公示の確認を完了しました。", "公示确认已完成。", "Disclosure check completed."],
    "공시 확인에 실패했습니다.": ["公示の確認に失敗しました。", "公示确认失败。", "Disclosure check failed."],
    "확인 상태를 알 수 없습니다.": ["確認状態が不明です。", "无法确认状态。", "Check status unknown."],
    "선택한 조건(최근 6개월)에서 확인된 공시가 없습니다. 조건을 바꾸거나 검색 결과가 반영된 뒤 새로고침해서 확인하세요.": [
      "選択した条件(直近6ヶ月)で確認された公示がありません。条件を変更するか、検索結果が反映された後に再読み込みして確認してください。",
      "所选条件（最近6个月）中没有已确认的公示。请更改条件，或在搜索结果反映后刷新页面确认。",
      "No confirmed disclosures under the selected conditions (recent 6 months). Change the conditions, or refresh after results are reflected."],

    // 분류·필터 라벨
    "분류": ["分類", "分类", "Category"],
    "대분류": ["大分類", "大类", "Main category"],
    "소분류": ["小分類", "小类", "Subcategory"],
    "장르": ["ジャンル", "类型", "Genre"],
    "기업공시": ["企業公示", "企业公示", "Corporate disclosure"],
    "확인된 공시": ["確認された公示", "已确认的公示", "Confirmed disclosures"],
    "저장된 최근 공시 보기(접힘)": ["保存された最近の公示を見る(折りたたみ)", "查看已保存的最新公示（折叠）", "View saved recent disclosures (collapsed)"],
    "공시 더 보기": ["公示をもっと見る", "查看更多公示", "Show more disclosures"],
    "표시할 최근 공시가 없습니다. ‘기업공시’에서 범위와 상태를 확인하세요.": [
      "表示する最近の公示がありません。「企業公示」で範囲と状態を確認してください。",
      "没有可显示的最新公示。请在“企业公示”中确认范围和状态。",
      "No recent disclosures to show. Check the scope and status in 'Corporate disclosure'."],
    "공시 수집은 잠시 보류 중이며 기존 저장 자료를 그대로 보존합니다. 최근 6개월 공시 ": [
      "公示の収集はしばらく保留中で、既存の保存資料をそのまま保持します。直近6ヶ月の公示 ",
      "公示收集暂时保留，现有已保存资料原样保存。最近6个月的公示 ",
      "Disclosure collection is on hold; existing saved data is preserved as is. Recent 6-month disclosures "],
    "공시 수집 재개 시각은 미정입니다(단타시스템 구축 완료 후).": [
      "公示収集の再開時期は未定です(短期売買システム構築の完了後)。",
      "公示收集恢复时间未定（短线交易系统构建完成后）。",
      "The resumption time for disclosure collection is undecided (after the short-term trading system is built)."],
    "공시 종목·수집은 ‘단타시스템 구축’ 완료 후 재개합니다. 지금은 기존 저장 자료만 보존합니다.": [
      "公示の銘柄・収集は「短期売買システム構築」の完了後に再開します。現在は既存の保存資料のみ保持します。",
      "公示标的·收集将在“短线交易系统构建”完成后恢复。现在仅保存现有已存资料。",
      "Disclosure coverage/collection resumes after the short-term trading system is built. For now, only existing saved data is preserved."],
    "공시일: ": ["公示日: ", "公示日：", "Filed: "],
    "건 공시": ["件の公示", "条公示", " disclosures"],
    "건 표시 중": ["件を表示中", "条显示中", " shown"],
    "건 · 공시 ": ["件・公示 ", "条·公示 ", " · disclosures "],

    // 확인 시각(사용자 요구: 공시/행사 시각 분리 표기)
    "공시 확인 시각:": ["公示確認時刻: ", "公示确认时间：", "Disclosure check time: "],
    " (공시 확인 시각·행사 확인 시각과 별개)": [" (公示確認時刻・行事確認時刻とは別)", "（与公示确认时间·活动确认时间无关）", " (separate from disclosure/event check times)"],

    // 확인 상태·업데이트 상태
    "확인 예정: 매일 09:00·18:00 (한국 시각)": ["確認予定: 毎日 09:00・18:00 (韓国時間)", "预定确认：每日 09:00·18:00（韩国时间）", "Scheduled: daily 09:00 & 18:00 (Korea time)"],
    "현재 예약 상태: 매일 09:00·18:00(한국 시각) 정기 확인 활성화": [
      "現在の予約状態: 毎日 09:00・18:00(韓国時間)の定期確認が有効",
      "当前预定状态：每日 09:00·18:00（韩国时间）定期确认已启用",
      "Current schedule: daily 09:00 & 18:00 (Korea time) regular checks enabled"],
    "정기 확인(공연·방청 공지와 기업 공시)이 활성화되어 있습니다. 확인 결과는 이 채팅으로 보고하고, HTTPS 앱에 등록한 기기로 발송을 요청합니다.": [
      "定期確認(公演・観覧告知と企業公示)が有効です。確認結果はこのチャットで報告し、HTTPSアプリに登録した端末へ送信を要求します。",
      "定期确认（演出·观览公告与企业公示）已启用。确认结果将在此聊天中报告，并向HTTPS应用已注册的设备请求推送。",
      "Regular checks (performance/audience notices and corporate disclosures) are enabled. Results are reported in this chat, and sends are requested to devices registered in the HTTPS app."],
    "마지막 확인 시각": ["最終確認時刻", "最后确认时间", "Last checked"],
    "마지막 확인 기준 진행중": ["最終確認基準で開催中", "以最后确认为准进行中", "Ongoing as of last check"],
    "아직 실제 공시 확인 결과가 이 화면에 반영되지 않았습니다. 결과가 반영되면 이 화면에 표시됩니다.": [
      "まだ実際の公示確認結果がこの画面に反映されていません。結果が反映されるとこの画面に表示されます。",
      "实际的公示确认结果尚未反映到此页面。结果反映后将显示在此页面。",
      "The actual disclosure check results have not yet been reflected on this screen. They will appear here once reflected."],
    "이 화면에 반영된 확인된 공시: ": ["この画面に反映された確認済み公示: ", "本页面已反映的已确认公示：", "Confirmed disclosures reflected here: "],
    "저장된 안내 건수: ": ["保存された案内件数: ", "已保存的告知条数：", "Saved guide count: "],

    // 공통 접속사 조각(런타임)
    "건": ["件", "条", ""],
    "표시 중": ["表示中", "显示中", "shown"],
    "표시 ": ["表示 ", "显示 ", "Showing "],
    "미확인(0건)": ["未確認(0件)", "未确认（0条）", "Unconfirmed (0)"],
    "(미확인 · 0건)": ["(未確認・0件)", "（未确认·0条）", " (Unconfirmed · 0)"],
    "0건": ["0件", "0条", "0"],

    // ---- 동적 건수·조합 조각 (숫자가 앞뒤로 붙는 런타임 문자열) ----
    "총 ": ["合計 ", "共 ", "Total "],
    "총 N개": ["合計N件", "共N项", "Total N"],
    "총 N건 공시": ["合計N件の公示", "共N条公示", "Total N disclosures"],
    "개 행사": ["件の行事", "个活动", " events"],
    "건 중 ": ["件中 ", "条中 ", " of "],
    "건 남음)": ["件残り)", "条剩余)", " remaining)"],
    "더 보기 (": ["もっと見る (", "查看更多 (", "Show more ("],
    "건 (기존 방송 안내 ": ["件 (既存の放送案内 ", "条（现有广播告知 ", " (existing broadcast guides "],
    "건 + 방송·기타 안내 ": ["件 + 放送・その他案内 ", "条 + 广播·其他告知 ", " + broadcast/other guides "],
    "건 / 전체 ": ["件 / 全体 ", "条 / 全部 ", " / all "],
    "건 · 공식 안내 ": ["件・公式案内 ", "条·官方告知 ", " · official guides "],
    "건 · 상태 ": ["件・状態 ", "条·状态 ", " · status "],
    "건 표시 · ": ["件表示・", "条显示·", " shown · "],
    "건만 보여줍니다. 검색어를 더 입력하세요.": ["件のみ表示します。検索語をさらに入力してください。", "仅显示条。请输入更多搜索词。", " matches shown. Enter more search terms."],
    "개, 분류 관계 ": ["件、分類関係 ", "个，分类关系 ", " records, category relations "],
    "건입니다. ": ["件です。", "条。", " records. "],
    "건입니다. 앞 ": ["件です。先頭", "条。前", " records. The first "],
    "일치 항목이 ": ["一致項目が", "匹配项为 ", ""],
    "표시 대상 행사 ": ["表示対象の行事 ", "显示对象活动 ", "Events shown: "],
    "표시 순서": ["表示順", "显示顺序", "Display order"],
    "일치하는 예시가 없습니다. 검색어를 지우거나 대분류를 바꾸세요.": ["一致する例がありません。検索語を消すか大分類を変更してください。", "没有匹配的示例。请清除搜索词或更改大类。", "No matching examples. Clear the search term or change the main category."],

    // ---- 공시 화면 동적 문구 ----
    "표시 기준: 한국 오늘(": ["表示基準: 韓国の本日(", "显示基准：韩国今日（", "Scope: today's date in Korea ("],
    ") 기준 최근 6개월(": [") 基準・直近6ヶ月(", "）基准最近6个月（", ") — recent 6 months ("],
    ") 공시만 표시합니다. 미래·잘못된·미확인 날짜는 제외합니다.": [") の公示のみ表示します。未来・誤り・未確認の日付は除外します。", "）的公示。未来·错误·未确认的日期将被排除。", ") disclosures only. Future, invalid, or unconfirmed dates are excluded."],
    "한국 오늘 날짜를 확인하지 못해 공시 기간을 계산하지 못했습니다.": ["韓国の本日の日付を確認できなかったため、公示期間を計算できませんでした。", "未能确认韩国今日日期，无法计算公示期间。", "Could not determine today's date in Korea, so the disclosure window could not be computed."],
    "공시일 ": ["公示日 ", "公示日 ", "Filed "],
    ") · 공시일 ": [")・公示日 ", "）·公示日 ", ") · filed "],
    "공시 확인 기록 없음": ["公示確認の記録なし", "无公示确认记录", "no disclosure check record"],
    "건 (한국 오늘 기준 최근 6개월 창)": ["件 (韓国の本日基準・直近6ヶ月の窓)", "条（以韩国今日为基准的最近6个月窗口）", " (recent 6-month window as of today, Korea)"],

    // ---- 확인 시각·상태 동적 문구 ----
    "행사(공연·팬미팅·음악방송) 확인 시각: ": ["行事(公演・ファンミーティング・音楽放送)の確認時刻: ", "活动（演出·粉丝见面会·音乐节目）确认时间：", "Event (performance/fan meeting/music show) check time: "],
    " (한국 시각)": [" (韓国時間)", "（韩国时间）", " (Korea time)"],
    " (한국 시각 아님 · 공시 확인 시각과 별개)": [" (韓国時間ではない・公示確認時刻とは別)", "（非韩国时间·与公示确认时间无关）", " (not Korea time · separate from disclosure check time)"],
    " · 한국 시각": [" · 韓国時間", " · 韩国时间", " · Korea time"],
    " · 마지막 확인 ": [" · 最終確認 ", " · 最后确认 ", " · last checked "],
    " · 시작·종료일 기준": [" · 開始・終了日基準", " · 以开始·结束日为准", " · by start/end date"],
    "공식 안내 조회 시각: ": ["公式案内の照会時刻: ", "官方告知查询时间：", "Official guide checked at: "],
    "공식 안내 조회 시각: 미확인": ["公式案内の照会時刻: 未確認", "官方告知查询时间：未确认", "Official guide checked at: unconfirmed"],
    "방송·기타 안내 마지막 확인 시각: ": ["放送・その他案内の最終確認時刻: ", "广播·其他告知最后确认时间：", "Broadcast/other guides last checked: "],
    "방송·기타 안내 확인 상태: ": ["放送・その他案内の確認状態: ", "广播·其他告知确认状态：", "Broadcast/other guides check status: "],
    "방송·기타 안내 미확인 범위:": ["放送・その他案内の未確認範囲:", "广播·其他告知未确认范围：", "Broadcast/other guides unconfirmed scope:"],
    "마지막 확인 시각: ": ["最終確認時刻: ", "最后确认时间：", "Last checked: "],
    "마지막 확인 시각: 아직 없음": ["最終確認時刻: まだなし", "最后确认时间：暂无", "Last checked: none yet"],
    "자료 확인 상태: ": ["資料の確認状態: ", "资料确认状态：", "Data check status: "],
    "자료 확인 상태: 아직 확인 전": ["資料の確認状態: まだ未確認", "资料确认状态：尚未确认", "Data check status: not yet checked"],
    "아직 확인하지 않은 분야: ": ["まだ確認していない分野: ", "尚未确认的领域：", "Not yet checked fields: "],
    "확인한 기업: ": ["確認した企業: ", "已确认企业：", "Companies checked: "],
    "고유기업 ": ["固有企業 ", "独立企业 ", "Unique companies "],
    "확인된 항목": ["確認された項目", "已确认项目", "Confirmed items"],
    "미확인 항목": ["未確認の項目", "未确认项目", "Unconfirmed items"],
    "상태 알 수 없음": ["状態不明", "状态未知", "Status unknown"],
    "업데이트 상태": ["更新状態", "更新状态", "Update status"],
    "업데이트 상태 보기": ["更新状態を見る", "查看更新状态", "View update status"],
    "최초 로드": ["初回読み込み", "首次加载", "Initial load"],
    "아직 없음": ["まだなし", "暂无", "None yet"],
    "옛 저장 값": ["旧保存値", "旧保存值", "Old saved value"],
    "오늘 날짜 그룹": ["本日の日付グループ", "今日日期分组", "Today's date group"],
    "오늘보다 과거": ["本日より過去", "早于今日", "Before today"],

    // ---- 정보 바·런타임 조합 조각 (공시/행사 확인 시각) ----
    " · 공시 확인 ": [" · 公示確認 ", " · 公示确认 ", " · disclosure check "],
    " · 공시 확인 기록 없음": [" · 公示確認の記録なし", " · 无公示确认记录", " · no disclosure check record"],
    " · 기업공시": [" · 企業公示", " · 企业公示", " · corporate disclosure"],

    // ---- 공시 분야 주제 문구 ----
    "기업 공시 목록": ["企業公示リスト", "企业公示列表", "Corporate disclosure list"],
    "공식 전자공시 목록을 분야별로 확인하세요.": ["公式電子公示リストを分野別に確認してください。", "请按领域查看官方电子公示列表。", "Check the official electronic disclosure list by field."],
    "반도체 분야 공시": ["半導体分野の公示", "半导体领域公示", "Semiconductor field disclosures"],
    "전력·전력설비 분야 공시": ["電力・電力設備分野の公示", "电力·电力设施领域公示", "Power and power-equipment field disclosures"],
    "전선·케이블 분야 공시": ["電線・ケーブル分野の公示", "电线·电缆领域公示", "Cable and wire field disclosures"],
    "바이오 분야 공시": ["バイオ分野の公示", "生物领域公示", "Bio field disclosures"],
    "제약 분야 공시": ["製薬分野の公示", "制药领域公示", "Pharmaceutical field disclosures"],
    "원자력 분야 공시": ["原子力分野の公示", "核能领域公示", "Nuclear field disclosures"],
    "건설 분야 공시": ["建設分野の公示", "建设领域公示", "Construction field disclosures"],
    "조선 분야 공시": ["造船分野の公示", "造船领域公示", "Shipbuilding field disclosures"],
    "로봇 분야 공시": ["ロボット分野の公示", "机器人领域公示", "Robotics field disclosures"],
    "2차전지 분야 공시": ["二次電池分野の公示", "二次电池领域公示", "Rechargeable-battery field disclosures"],
    "ESS·에너지저장 분야 공시": ["ESS・エネルギー貯蔵分野の公示", "ESS·储能领域公示", "ESS/energy-storage field disclosures"],

    // ---- 회차별 모집 런타임 조각 ----
    "회차별 모집: ": ["回別の募集: ", "按场次招募：", "Recruitment by session: "],
    "회차별 요약": ["回別の要約", "按场次摘要", "Session summary"],
  };

  // ==========================================================================
  // 6. 엔진
  // ==========================================================================
  // 사전 키를 정규화(공백 정리)해 조회용 사전을 다시 만듭니다.
  // (자료 값이 여러 공백/앞뒤 공백을 포함해도 안정적으로 일치시키기 위함입니다.)
  function normalizeDict(dict) {
    var out = {};
    for (var k in dict) {
      if (!Object.prototype.hasOwnProperty.call(dict, k)) { continue; }
      out[norm(k)] = dict[k];
    }
    return out;
  }
  TERMS = normalizeDict(TERMS);
  COMPANIES = normalizeDict(COMPANIES);
  SECTORS = normalizeDict(SECTORS);
  UI_EXACT = normalizeDict(UI_EXACT);
  TAGS = normalizeDict(TAGS);

  var TERM_KEYS = Object.keys(TERMS).sort(function (a, b) {
    return b.length - a.length; // 긴 토큰 우선
  });
  var COMPANY_KEYS = Object.keys(COMPANIES).sort(function (a, b) {
    return b.length - a.length;
  });

  function valOf(dict, key, idx) {
    var v = dict[key];
    return v && v[idx] != null ? v[idx] : null;
  }

  // 공시 제목 조립: 태그 + 재무 모듈 토큰. 숫자/날짜/라틴/기호는 그대로 둔다.
  // 커버 못한 한글이 남으면 null 을 반환해 호출측이 원문을 유지하게 한다.
  function tokenizeDisclosure(text, idx) {
    var out = "";
    var i = 0;
    var n = text.length;
    // 앞쪽 공백은 " " 로 보존(런타임 정리 대상)
    while (i < n) {
      var c = text.charAt(i);
      var code = text.charCodeAt(i);

      // 1) 접두 태그
      if (c === "[") {
        var tagHit = null;
        for (var tk in TAGS) {
          if (text.substr(i, tk.length) === tk) { tagHit = tk; break; }
        }
        if (tagHit) {
          out += valOf(TAGS, tagHit, idx);
          i += tagHit.length;
          continue;
        }
      }

      // 2) 가장 긴 재무 모듈
      var matched = null;
      for (var k = 0; k < TERM_KEYS.length; k += 1) {
        var key = TERM_KEYS[k];
        if (key.length <= n - i && text.substr(i, key.length) === key) {
          matched = key;
          break;
        }
      }
      if (matched != null) {
        out += valOf(TERMS, matched, idx);
        i += matched.length;
        continue;
      }

      // 3) 한글 음절이 남으면 미커버 → 실패
      if (code >= 0xac00 && code <= 0xd7a3) {
        return null;
      }

      // 4) 그 외(숫자·라틴·공백·괄호·기호·마침표)는 그대로 보존
      out += c;
      i += 1;
    }
    return out;
  }

  // 기업명 번역: 완전 일치 우선, 아니면 가장 긴 기업명 토큰을 치환.
  function translateCompany(text, idx) {
    var key = norm(text);
    if (Object.prototype.hasOwnProperty.call(COMPANIES, key)) {
      return valOf(COMPANIES, key, idx);
    }
    // 부분 토큰 치환(앞뒤 수식어가 붙은 경우)
    var out = "";
    var i = 0;
    var n = key.length;
    while (i < n) {
      var m = null;
      for (var k = 0; k < COMPANY_KEYS.length; k += 1) {
        var ck = COMPANY_KEYS[k];
        if (ck.length <= n - i && key.substr(i, ck.length) === ck) { m = ck; break; }
      }
      if (m == null) {
        return null;
      }
      out += valOf(COMPANIES, m, idx);
      i += m.length;
    }
    return out;
  }

  // 분야 번역
  function translateSector(text, idx) {
    var key = norm(text);
    if (Object.prototype.hasOwnProperty.call(SECTORS, key)) {
      return valOf(SECTORS, key, idx);
    }
    return null;
  }

  // 화면 텍스트 번역(한 언어). 커버 못하면 null.
  function translateOne(text, idx) {
    if (typeof text !== "string") {
      return null;
    }
    var key = norm(text);
    if (!key) {
      return null;
    }
    // 한국어가 전혀 없으면 변환 대상 아님 → null(원문 유지).
    if (!hasHangul(key)) {
      return null;
    }
    // 1) UI 정확 일치
    if (Object.prototype.hasOwnProperty.call(UI_EXACT, key)) {
      var uv = valOf(UI_EXACT, key, idx);
      if (uv != null) {
        return uv;
      }
    }
    // 2) 기업명 완전 일치
    if (Object.prototype.hasOwnProperty.call(COMPANIES, key)) {
      return valOf(COMPANIES, key, idx);
    }
    // 3) 분야
    if (Object.prototype.hasOwnProperty.call(SECTORS, key)) {
      return valOf(SECTORS, key, idx);
    }
    // 4) 공시 제목 조립
    var disc = tokenizeDisclosure(key, idx);
    if (disc != null) {
      return disc;
    }
    return null;
  }

  var api = {
    translate: function (text, locale) {
      if (locale === "ko" || locale == null) {
        return text;
      }
      if (locale === "all") {
        var out = {};
        for (var i = 0; i < LOCALES.length; i += 1) {
          out[LOCALES[i]] = translateOne(text, i);
        }
        return out;
      }
      var idx = li(locale);
      if (idx < 0) {
        return null;
      }
      return translateOne(text, idx);
    },
    has: function (text) {
      var key = norm(text);
      if (!key || !hasHangul(key)) {
        return false;
      }
      return translateOne(text, 0) != null;
    },
    locales: LOCALES.slice(),
    // 진단용: 사전 크기
    stats: function () {
      return {
        tags: Object.keys(TAGS).length,
        terms: TERM_KEYS.length,
        companies: COMPANY_KEYS.length,
        sectors: Object.keys(SECTORS).length,
        uiExact: Object.keys(UI_EXACT).length
      };
    }
  };

  window.BoreogallaeScreenText = api;
})();


