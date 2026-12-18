export const langs = ["简体中文", "繁體中文", "English", "日本語", "한국어"];
export const codes = ["zh-CN", "zh-TW", "en", "ja", "ko"];
const copy = {
promotionPrize:"首次晋级奖励|首次晉級獎勵|First promotion prize|初回合格報酬|첫 승급 보상",
rankBadge:"晋级徽章|晉級徽章|Promotion badge|昇級バッジ|승급 배지",
boost:"对战奖励加成|對戰獎勵加成|Match bonus|対戦ボーナス|대전 보너스",
includedBonus:"已含棋力加成|已含棋力加成|Bonus included|加算済み|포함된 보너스",
newPuzzles:"道新题|道新題|new puzzles|問（初見）|새 문제",
honorSet:"专属头像框与称号|專屬頭像框與稱號|Frame & title|限定フレームと称号|전용 테두리와 칭호",
honor0:"默认装扮|預設裝扮|Default|標準|기본",
honor15:"青竹初段|青竹初段|Bamboo Adept|若竹初段|청죽 초단",
honor17:"碧海棋士|碧海棋士|Ocean Strategist|碧海の棋士|벽해의 기사",
honor19:"紫云高手|紫雲高手|Violet Cloud Master|紫雲の達人|자운 고수",
honor21:"金曜棋圣|金曜棋聖|Golden Go Sage|金耀の棋聖|금빛 기성",
bonusRule:"完成 30 题校准后，认证级别从 15K 起每升一级，对战基础 XP 和金币加成提高 5 个百分点，7D 最高加成 105%。每日前 10 局有效 AI 对战享受加成，每局分别四舍五入。任务、晋级奖励和榜单积分不受影响。|完成 30 題校準後，認證級別從 15K 起每升一級，對戰基礎 XP 和金幣加成提高 5 個百分點，7D 最高 105%。每日前 10 局有效 AI 對戰適用，逐局四捨五入。任務、晉級獎勵及榜單積分不受影響。|After 30 rated puzzles, each certified rank above 15K adds 5 percentage points to base XP and coins, up to 105% at 7D. Applies to 10 valid AI matches daily, rounded per match. Quest rewards, exam prizes and leaderboard scores stay unchanged.|30問の判定後、認定15級から1段階ごとに基本XPとコインが5ポイントずつ増え、七段で最大+105%。毎日有効なAI戦10局まで、局ごとに四捨五入。任務・試験報酬と順位点は対象外。|30문제 보정 후 인증 15급부터 한 단계마다 기본 XP와 코인 보너스가 5%p씩 올라 7단에서 최대 105%입니다. 매일 유효 AI전 10판까지 판별 반올림합니다. 미션, 승급 보상과 순위 점수는 제외됩니다.",
rankRules:"校准后棋力分下降不会降级。首次晋级可得对应奖励和徽章。失败或退出后再做 10 道计分题且达到分数要求即可重考。|校準後棋力分下降不會降級。首次晉級可得對應獎勵和徽章。失敗或退出後再做 10 道計分題並達標可重考。|No demotion after calibration. First promotions earn a prize and badge. After failing or quitting, play 10 more rated puzzles and meet the threshold to retry.|校正後の降級なし。初合格で報酬とバッジ。不合格・中断後は対象10問と基準点達成で再挑戦。|보정 후 강등되지 않습니다. 첫 승급 시 보상과 배지 지급. 실패·포기 후 기력 문제 10개를 더 풀고 기준을 충족하면 재응시 가능합니다.",
testInfo:"每题计入总时限 30 秒，可自由分配。|每題計入總時限 30 秒，可自由分配。|30 seconds per puzzle, pooled across the exam.|1問30秒分の合計時間を自由に使えます。|문제당 30초를 합산해 자유롭게 사용하세요.",
  calibrateHint:
    "累计完成 30 道计分题后，按当时棋力分确定认证级别。|累計完成 30 道計分題後，依當時棋力分確定認證級別。|Your rank is set from your rating after 30 rated puzzles.|対象30問でその時のレートから段級位が決まります。|기력 문제 30개 완료 시 당시 점수로 등급이 결정됩니다.",
  ratingShort:
    "距考试门槛还差|距考試門檻還差|Rating points needed|受験まであと|시험까지 필요한 점수",
  beginPromo:
    "开始晋级挑战|開始晉級挑戰|Start promotion exam|昇級試験に進む|승급 도전 시작",
  trainSkill:
    "去提升棋力 · AI 对战|去提升棋力 · AI 對戰|Improve rating · AI match|棋力を磨く · AI対戦|기력 올리기 · AI 대전",
  examExample:
    "例如，校准后认证为 10K，棋力分达到 1200 时，进入「竞技 → 晋级挑战」。在 5 分钟内完成 10 道 9K 新题，至少答对 7 道即可升到 9K。|例如，校準後認證為 10K，棋力分達到 1200 時，進入「競技 → 晉級挑戰」。5 分鐘內完成 10 道 9K 新題，至少答對 7 道即可升到 9K。|For example, after calibration at 10K, reach 1200 and open Arena → Promotion. Finish 10 new 9K puzzles in 5 minutes with at least 7 correct to earn 9K.|例として10級確定後、1200点で対戦から昇級試験へ。5分以内に9級の新規10問を終え、7問以上正解で9級です。|예를 들어 10급 확정 후 1200점을 달성하고 대전에서 승급 도전을 여세요. 5분 안에 9급 새 문제 10개를 완료하고 7개 이상 맞히면 9급입니다.",
  extraRewards:
    "首胜、首次复盘和累计答对等成就会自动解锁。对战和任务获得的金币可兑换装扮。|首勝、首次復盤和累計答對等成就會自動解鎖。對戰和任務獲得的金幣可兌換裝扮。|Your first win, first review and correct-answer milestones unlock badges automatically. Spend coins from matches and quests on cosmetics.|初勝利・初復習・累計正解でバッジを獲得。対戦や任務のコインで着せ替えができます。|첫 승리, 첫 복기, 누적 정답으로 배지를 자동 획득합니다. 대전과 미션에서 얻은 코인으로 꾸미기 아이템을 구매하세요.",
  mailNetwork:
    "暂时无法连接邮件服务，请稍后重试。|暫時無法連線郵件服務，請稍後重試。|Cannot reach the mail service. Try later.|メールサービスに接続できません。|메일 서비스에 연결할 수 없습니다.",
  mailSandbox:
    "测试发件地址仅支持 Resend 账号本人的邮箱。其他邮箱请等待发件域名验证。|測試寄件地址僅支援 Resend 帳號本人的信箱。其他信箱請等待寄件網域驗證。|Test sender only supports the Resend account owner's email until a domain is verified.|テスト送信はResendアカウント所有者のアドレスのみ対応しています。|테스트 발신자는 Resend 계정 소유자의 이메일만 지원합니다.",
  mailDomain:
    "发件域名未通过验证，请联系管理员。|寄件網域未通過驗證，請聯絡管理員。|Sender domain is unverified. Contact support.|送信ドメインが未認証です。|발신 도메인이 인증되지 않았습니다.",
  mailAccess:
    "邮件服务授权失败，请联系管理员。|郵件服務授權失敗，請聯絡管理員。|Mail service authorization failed. Contact support.|メール送信の認証に失敗しました。|메일 서비스 인증에 실패했습니다.",
  bound: "已绑定邮箱|已綁定信箱|Linked email|登録メール|연결된 이메일",
  logout: "退出登录|登出|Sign out|ログアウト|로그아웃",
  emailLogin:
    "邮箱登录 / 绑定|信箱登入 / 綁定|Sign in or link email|メールでログイン・連携|이메일 로그인 및 연결",
  emailAddr: "邮箱地址|電子信箱|Email address|メールアドレス|이메일 주소",
  accountHint:
    "新邮箱将绑定当前游客进度。已有账号将打开原存档，游客进度单独保留，不合并。|新信箱會綁定目前訪客進度。已有帳號會開啟原存檔，訪客進度另存，不合併。|A new email keeps this guest’s progress. An existing account opens its own save. Guest progress stays separate.|新規メールはゲスト記録を引き継ぎます。既存アカウントは元の記録を開き、ゲスト記録は別に残ります。|새 이메일은 현재 게스트 기록에 연결됩니다. 기존 계정 로그인 시 게스트 기록은 별도로 유지됩니다.",
  sendCode: "发送验证码|傳送驗證碼|Send code|コードを送信|인증번호 전송",
  sentCode:
    "验证码已发送，5 分钟内有效。|驗證碼已傳送，5 分鐘內有效。|Code sent. Valid for 5 minutes.|送信しました。5分間有効です。|전송했습니다. 5분간 유효합니다.",
  codeHint: "6 位验证码|6 位驗證碼|6-digit code|6桁のコード|6자리 인증번호",
  verifyEmail:
    "验证并登录|驗證並登入|Verify and sign in|確認してログイン|인증 후 로그인",
  badEmail:
    "请输入有效的邮箱地址。|請輸入有效的信箱。|Enter a valid email.|メールアドレスを確認してください。|이메일 주소를 확인하세요.",
  badCode:
    "验证码有误、已失效或尝试过多。|驗證碼錯誤、已失效或嘗試過多。|Invalid or expired code, or too many attempts.|コードが無効か試行回数を超えました。|인증번호 오류, 만료 또는 시도 횟수 초과입니다.",
  tooMany:
    "请求过于频繁，请稍后再试。|請求過於頻繁，請稍後再試。|Too many requests. Try later.|時間をおいて再試行してください。|잠시 후 다시 시도하세요.",
  mailFailed:
    "发送失败，请稍后重试。|傳送失敗，請稍後重試。|Delivery failed. Try later.|送信できませんでした。|전송 실패. 나중에 다시 시도하세요.",
  mailSetup:
    "当前环境尚未开通邮件发送。|目前環境尚未開通郵件傳送。|Email delivery is not configured.|メール送信は未設定です。|메일 전송이 설정되지 않았습니다.",
  expired:
    "请重新打开应用再登录。|請重新開啟應用程式再登入。|Reopen the app to sign in.|アプリを開き直してください。|앱을 다시 열어 로그인하세요.",
  choosePhoto: "从相册选择|從相簿選擇|Choose a photo|写真を選択|사진 선택",
  publicPhoto:
    "头像会公开显示在排行榜。只上传裁剪后的头像。|頭像會公開顯示在排行榜。只上傳裁剪後的頭像。|Your avatar is public on leaderboards. Only the crop is uploaded.|ランキングに公開されます。切り抜いた部分のみ送信します。|순위에 공개됩니다. 자른 부분만 업로드합니다.",
  badPhoto:
    "请选择可读取的 JPG、PNG 或 WebP，最多 10 MB、3200 万像素。|請選擇可讀取的 JPG、PNG 或 WebP，最多 10 MB、3200 萬像素。|Use a valid JPG, PNG or WebP up to 10 MB and 32 MP.|JPG・PNG・WebP、10 MB・3200万画素以内。|JPG, PNG, WebP 최대 10 MB, 3200만 화소.",
  guestNote:
    "游客存档 · 进度保存在服务器。换机、卸载或清除本机数据后可能无法找回。|遊客存檔 · 進度保存在伺服器。換機、解除安裝或清除本機資料後可能無法找回。|Guest progress is saved on the server. Switching devices, uninstalling or clearing data may lose access.|ゲストの進行状況はサーバーに保存されます。機種変更・削除・データ消去後は復元できない場合があります。|게스트 기록은 서버에 저장됩니다. 기기 변경, 앱 삭제 또는 데이터 삭제 시 복구가 어려울 수 있습니다.",
  activityScore: "周活跃分|週活躍分|Weekly points|週間ポイント|주간 점수",
  avatar: "换头像|換頭像|Avatar|アイコン|아바타",
  log_avatar: "修改头像|修改頭像|Avatar changed|アイコン変更|아바타 변경",
  pendingXP:
    "有效完赛后|有效完賽後|On valid finish|有効対局終了時|유효 대전 완료 시",
  coinsUnit: "金币|金幣|coins|コイン|코인",
  simNote:
    "前 50 名 · 同分并列 · AI 为模拟玩家|前 50 名 · 同分並列 · AI 為模擬玩家|Top 50 · Shared ranks · AI players are simulated|上位50人 · 同点同順位 · AI は仮想プレイヤー|상위 50명 · 동점 공동 순위 · AI는 가상 사용자",
  guide: "新手帮助|新手幫助|Quick guide|初心者ガイド|초보자 도움말",
  rename: "修改昵称|修改暱稱|Edit name|名前変更|닉네임 수정",
  badName:
    "公开昵称限 2–16 个字符，可用文字、数字、空格、_ 和 -。|公開暱稱限 2–16 個字元，可用文字、數字、空格、_ 和 -。|Public name, 2–16 letters, numbers, spaces, _ or -.|公開名は文字・数字・空白・_・- で2〜16文字。|공개 이름은 문자, 숫자, 공백, _, - 로 2~16자입니다.",
  saveName: "保存|儲存|Save|保存|저장",
  logs: "最近操作|最近操作|Recent activity|操作履歴|최근 기록",
  log_load: "同步|同步|Sync|同期|동기화",
  log_rename: "改名|改名|Rename|名前変更|이름 변경",
  log_move: "落子|落子|Move|着手|착수",
  log_pass: "跳过|跳過|Skip|スキップ|건너뛰기",
  log_finish: "完赛|完賽|Finish|終了|완료",
  log_quit: "退出|退出|Quit|退出|나가기",
  log_timeout: "超时|逾時|Timeout|時間切れ|시간 초과",
  log_review: "复盘|復盤|Review|復習|복기",
  log_buy: "装扮|裝扮|Cosmetics|着せ替え|꾸미기",
  log_start: "开局|開局|Start|開始|시작",
  weeklyRank: "活跃榜|活躍榜|Activity|活動|활동",
  skillRank: "棋力榜|棋力榜|Skill|棋力|기력",
  starRank: "挑战榜|挑戰榜|Stars|挑戦|도전",
  weekInfo:
    "周活跃榜 · 每日首局 AI 对战 +30，复盘有效对局 +30，第二局 +40。每周最多 700 分，周一 UTC 00:00 重置。|週活躍榜 · 每日首局 AI 對戰 +30，復盤有效對局 +30，第二局 +40。每週最多 700 分，週一 UTC 00:00 重置。|Weekly activity · First AI match +30, review a valid match +30, second match +40 each day. Max 700. Resets Monday 00:00 UTC.|毎日AI初戦 +30、有効局の復習 +30、2戦目 +40。週700点まで。月曜 UTC 00:00 更新。|매일 AI 첫 대전 +30, 유효 대전 복기 +30, 두 번째 대전 +40. 주 700점 한도, 월요일 UTC 00:00 초기화.",
  skillInfo:
    "棋力榜 · 定级和 AI 对战中首次落子作答的新题按难度和正误调整棋力，练习与复盘不计。网站网络等级去掉 +，15K 至 7D。|棋力榜 · 定級和 AI 對戰中首次落子作答的新題按難度和正誤調整棋力，練習與復盤不計。網站網路等級去掉 +，15K 至 7D。|Skill · Only new puzzles attempted in placement and AI matches count. Difficulty and accuracy affect rating in both directions. Website ranks run from 15K to 7D, ignoring +.|棋力 · 判定とAI戦で着手した初見問題のみ、難度と正誤で上下。サイトの級段位は + を除く15K〜7D。|기력 · 배치와 AI전에서 처음 착수한 문제의 난도와 정오에 따라 변동합니다. 사이트 등급은 +를 제외한 15K~7D입니다.",
  hWeekly: "活跃分|活躍分|Activity points|活動ポイント|활동 점수",
  hSkill: "棋力分|棋力分|Skill rating|棋力レート|기력 점수",
  hStars: "挑战星级|挑戰星級|Challenge stars|挑戦の星|도전 별",
  hLevel: "账号等级|帳號等級|Account level|アカウントレベル|계정 레벨",
  hRank:
    "实际级别（认证段级位）|實際級別（認證段級位）|Certified Go rank|認定段級位|인증 급수·단위",
  hGold: "金币|金幣|Coins|コイン|코인",
  goldMeaning:
    "金币是游戏内货币，用于购买头像框、棋子、棋盘等外观。外观购买后永久拥有，不影响胜负、棋力或加成。|金幣是遊戲內貨幣，用於購買頭像框、棋子、棋盤等外觀。外觀購買後永久擁有，不影響勝負、棋力或加成。|Coins are the in-game currency for avatar frames, stones and boards. Owned items are permanent and never affect results, ratings or bonuses.|コインはゲーム内通貨で、額縁・碁石・盤などの外観に使います。購入後は永久に保持し、勝敗や棋力、ボーナスには影響しません。|코인은 게임 내 화폐로 아바타 테두리, 바둑돌, 바둑판 등 외형에 사용합니다. 구매 후 영구 보유하며 승패·기력·보너스에 영향이 없습니다.",
  goldEarn:
    "每天前 10 局有效 AI 对战：负或平得 10 金币，获胜得 15 金币，校准后按认证段位每级再加成 5%。每日任务：首局 10、首次复盘 10、当日两局 10、活跃满 100 再得 30。每周有 4 天完成有效对战再得 100。首次晋级一次性发放 200～5000 金币。|每天前 10 局有效 AI 對戰：負或平得 10 金幣，獲勝得 15 金幣，校準後依認證段位每級再加成 5%。每日任務：首局 10、首次復盤 10、當日兩局 10、活躍滿 100 再得 30。每週有 4 天完成有效對戰再得 100。首次晉級一次發放 200～5000 金幣。|First 10 valid AI matches each day: 10 coins for a loss or draw, 15 for a win, plus 5% per certified rank after calibration. Daily quests: 10 for the first match, 10 for the first review, 10 for a second match, 30 more at 100 activity. Four active days a week add 100. A first promotion pays 200–5,000 once.|毎日有効なAI戦の最初の10局：負け・引き分け10コイン、勝利15コイン、校正後は認定段級位ごとに+5%。デイリー：初戦10、初復習10、当日2戦目10、活動100でさらに30。週4日の有効対戦で+100。初回昇級は200〜5000コインを一回付与。|매일 유효 AI 대전 첫 10판: 패배·무승부 10코인, 승리 15코인, 보정 후 인증 등급마다 5% 추가. 일일 미션: 첫 판 10, 첫 복기 10, 당일 두 번째 판 10, 활동 100 시 30 추가. 주 4일 유효 대전 시 100 추가. 첫 승급 시 200~5000코인 1회 지급.",
  goldRules:
    "第 11 局起不再发金币；定级、自由练习、晋级考试本身、主动退出、纯跳过和教程不发金币；成就里程碑只发徽章。加成只作用于每日前 10 局的对战基础金币（四舍五入），任务和晋级奖励不加成。外观价格：头像框 100、棋子 500、棋盘 1200，重复购买不扣款。|第 11 局起不再發金幣；定級、自由練習、晉級考試本身、主動退出、純跳過和教程不發金幣；成就里程碑只發徽章。加成只作用於每日前 10 局的對戰基礎金幣（四捨五入），任務和晉級獎勵不加成。外觀價格：頭像框 100、棋子 500、棋盤 1200，重複購買不扣款。|No coins from the 11th match onward, placement, practice, the exam itself, quitting, skipping or tutorials. Achievement milestones grant badges only. The bonus applies only to base coins in the first 10 daily matches, rounded; quest and promotion rewards get no bonus. Prices: frame 100, stones 500, board 1,200; repurchases are free.|11局目以降・判定・練習・試験自体・途中退出・スキップ・チュートリアルでは付与されません。成就マイルストーンはバッジのみ。ボーナスは毎日10局までの基本コインにのみ適用（四捨五入）、任務と昇級報酬は対象外。価格：額縁100・碁石500・盤1200、重複購入は課金なし。|11번째 판부터, 배치, 연습, 시험 자체, 중도 포기, 건너뛰기, 튜토리얼에서는 지급되지 않습니다. 업적 마일스톤은 배지만 지급합니다. 보너스는 매일 첫 10판의 기본 코인에만 적용(반올림)되고 미션과 승급 보상은 제외됩니다. 가격: 테두리 100, 바둑돌 500, 바둑판 1200, 중복 구매 시 차감 없음.",
  hMeaning: "表示什么|表示什麼|What it means|意味|의미",
  hEarn: "如何增加|如何增加|How to earn it|増やし方|획득 방법",
  hRules: "计分规则|計分規則|Scoring rules|集計ルール|산정 규칙",
  hUp: "如何晋级|如何晉級|How to advance|昇級・昇段|승급 방법",
  hTable:
    "晋级对照表 · 目标级别 / 所需棋力分 / 答对题数|晉級對照表 · 目標級別 / 所需棋力分 / 答對題數|Promotion table · Rank / Rating / Correct answers|昇級表 · 目標 / レート / 正解数|승급표 · 목표 / 기력 점수 / 정답 수",
  weekMeaning:
    "记录你这周参加对战和复盘的情况，决定活跃榜排名。输棋也能得分。|記錄本週對戰和復盤情況，決定活躍榜排名。輸棋也能得分。|Tracks weekly play and review for the activity board. Losses count too.|今週の対戦と復習を記録し、活動順位を決めます。負けても獲得できます。|주간 대전과 복기 참여도를 나타내며 활동 순위를 결정합니다. 패배해도 얻습니다.",
  weekEarn:
    "每天完成第一局有效 AI 对战加 30 分，第二局加 40 分。首次看完有效 AI 对战中一题的复盘主线再加 30 分。|每天完成第一局有效 AI 對戰加 30 分，第二局加 40 分。首次看完有效 AI 對戰中一題的復盤主線再加 30 分。|Each day, finish one valid AI match for 30 points and a second for 40. Follow a solution to the end in a valid AI match review for another 30 once daily.|毎日、有効なAI戦の初戦で30点、2戦目で40点。有効局の1問を最後まで復習するとさらに30点。|매일 유효 AI 대전 첫 판 30점, 두 번째 판 40점. 유효 대전 한 문제의 정답 수순을 끝까지 복기하면 하루 한 번 30점 추가.",
  weekRules:
    "至少在 3 道题上落子并且不中途退出才算有效。每天最多 100 分，每周最多 700 分。周一北京时间 08:00 清零。|至少在 3 題落子且不中途退出才算有效。每天最多 100 分，每週最多 700 分。週一 UTC+8 08:00 歸零。|Play moves in at least 3 puzzles and don’t quit. Maximum 100 per day, 700 per week. Resets Monday at 00:00 UTC.|3問以上に着手し、途中退出しないこと。1日100点、週700点まで。毎週月曜 UTC 00:00 にリセット。|3문제 이상 착수하고 중도 포기하지 않아야 합니다. 하루 100점, 주 700점 한도. 월요일 UTC 00:00 초기화.",
  skillMeaning:
    "估算你当前的解题水平，范围 600–2700 分，决定棋力榜排名。昵称旁的 K 或 D 是当前估算级别。|估算目前解題水平，範圍 600–2700 分，決定棋力榜排名。暱稱旁的 K 或 D 是估算級別。|Estimates current puzzle strength from 600 to 2700 and sets your skill ranking. K or D by your name is an estimate.|現在の解答力を600〜2700点で示し棋力順位を決定。名前の横は推定段級位です。|현재 풀이 실력을 600~2700점으로 추정하며 기력 순위를 정합니다. 이름 옆 등급은 추정치입니다.",
  skillEarn:
    "定级或 AI 对战时，首次遇到的新题落子后才计分。答对通常涨分，答错可能掉分。解出比自己水平高的题，通常涨得更多。|定級或 AI 對戰中首次遇到的新題落子後才計分。答對通常加分，答錯可能扣分。解出較難的題通常加分更多。|Attempt a new puzzle in placement or an AI match. Correct answers generally raise your rating and mistakes can lower it. Harder solves usually earn more.|判定・AI戦の初見問題で着手すると対象。正解で上がり、不正解で下がることがあります。難問ほど正解時の伸びは大きくなります。|배치·AI전에서 처음 접한 문제에 착수하면 반영됩니다. 정답은 보통 상승, 오답은 하락할 수 있습니다. 어려운 문제를 맞히면 보통 더 오릅니다.",
  skillRules:
    "系统按题目难度和近期表现动态计算。重复题、未落子直接跳过、自由练习、复盘和晋级考试都不计棋力分。|依題目難度與近期表現動態計算。重複題、未落子跳過、自由練習、復盤和晉級考試不計分。|Changes depend on difficulty and recent results. Repeats, skips before playing, practice, review and exams are unrated.|難度と最近の成績で変動。再出題・着手前スキップ・練習・復習・試験は対象外。|난도와 최근 성적에 따라 변동합니다. 반복 문제, 착수 전 건너뛰기, 연습, 복기, 시험은 제외합니다.",
  starsMeaning:
    "衡量你挑战不同 AI 棋士的最佳成绩，决定挑战榜排名。|衡量挑戰不同 AI 棋士的最佳成績，決定挑戰榜排名。|Your best results against AI rivals determine the challenge leaderboard.|AIごとの最高成績を表し、挑戦順位を決めます。|AI별 최고 기록으로 도전 순위를 정합니다.",
  starsRules:
    "每位 AI 只保留最高星级。例如从 1 星提升到 3 星，总数只加 2 星。平局或失败不扣星。60 位 AI 共 180 星。|每位 AI 只保留最高星級。從 1 星升到 3 星，總數只加 2 星。平手或失敗不扣星。60 位 AI 共 180 星。|Only your best per rival counts. Improving from 1 to 3 adds 2. Draws and losses never cost stars. Maximum 180 across 60 rivals.|各AIの最高記録のみ。星1から3なら合計は2増えます。引き分け・敗北で減りません。60人で最大180星。|AI별 최고 기록만 반영합니다. 별 1개에서 3개가 되면 2개만 추가됩니다. 무승부·패배로 줄지 않으며 60명 합계 최대 180개입니다.",
  levelMeaning:
    "Lv. 记录你累计获得的经验值（XP），反映长期参与和任务进度。账号升级不会直接提升棋力或认证段位。|Lv. 記錄累積經驗值（XP），反映長期參與和任務進度。升級不會直接提高棋力或認證段位。|Lv. tracks lifetime XP from play and quests. Leveling up does not change your rating or certified rank.|Lv. は累積経験値（XP）による成長記録。上がっても棋力や認定段級位は変わりません。|Lv.은 누적 경험치(XP)에 따른 성장 기록입니다. 레벨이 올라도 기력과 인증 등급은 변하지 않습니다.",
  levelEarn:
    "每天前 10 局有效 AI 对战，每局基础 20 XP，每答对一题再加 2 XP，获胜另加 10 XP。完成任务和通过晋级考试也能获得 XP。|每天前 10 局有效 AI 對戰，每局 20 XP，每答對一題加 2 XP，獲勝另加 10 XP。任務和晉級考試也可獲得 XP。|Each of your first 10 valid AI matches daily gives 20 XP, plus 2 per correct answer and 10 for a win. Quests and passing exams also earn XP.|毎日有効なAI戦10局まで、1局20 XP、正解ごとに2 XP、勝利でさらに10 XP。任務と試験合格でも獲得できます。|매일 첫 유효 AI 대전 10판은 판당 20 XP, 정답마다 2 XP, 승리 시 10 XP 추가. 미션과 시험 합격으로도 얻습니다.",
  levelRules:
    "1 级升 2 级需 100 XP，之后每级多需 20 XP。满级 Lv.100 后每 5000 XP 得 1 颗荣誉星，最多 10 颗，单独计算，不计入挑战榜。|1 級升 2 級需 100 XP，之後每級多需 20 XP。滿級 Lv.100 後每 5000 XP 得 1 顆榮譽星，最多 10 顆，不計入挑戰榜。|Level 2 needs 100 XP. Each next level costs 20 more. After Lv.100, every 5,000 XP earns a prestige star, up to 10. These are separate from challenge stars.|Lv.2まで100 XP、以降は必要量が20ずつ増加。Lv.100以降は5000 XPごとに名誉星1つ、最大10。挑戦の星とは別です。|2레벨까지 100 XP, 이후 필요량은 20씩 증가합니다. Lv.100 이후 5000 XP마다 명예 별 1개, 최대 10개. 도전 별과 별개입니다.",
  rankMeaning:
    "在「我的」查看应用内认证棋力。K 表示级，15K 到 1K 数字越小越强。之后是 1D 到 7D，段数越大越强。|在「我的」查看應用內認證棋力。級位從 15K 到 1K，數字越小越強。之後從 1D 到 7D，段數越大越強。|Find your in-app certified rank on your profile. Climb from 15K to 1K, then from 1D to 7D.|マイページでアプリ内認定を確認。15級から1級へ、その後は初段から七段へ進みます。|내 정보에서 앱 내 인증 등급을 확인하세요. 15급부터 1급까지, 이후 1단부터 7단까지 올라갑니다.",
  rankEarn:
    "定级赛 10 题都要落子。累计 30 道计分题后，按当时棋力分校准级别。此后达到下一级分数并通过考试，就能晋升一级。|定級賽 10 題都要落子。累計 30 道計分題後依棋力分校準級別。之後達到下一級分數並通過考試即可升一級。|Play all 10 placement puzzles. Your rank is calibrated after 30 rated puzzles. Then reach the next rating threshold and pass its exam to advance one rank.|判定10問すべてに着手し、通算30問で段級位を校正。その後は次の基準点に達し、試験合格で1つ昇級・昇段します。|배치 10문제에 모두 착수하세요. 누적 30문제로 등급을 보정합니다. 이후 다음 기준 점수를 달성하고 시험에 합격하면 한 단계 올라갑니다.",
  starInfo:
    "挑战榜 · 60 位 AI 各取最高星数，合计最多 180 星。|挑戰榜 · 60 位 AI 各取最高星數，合計最多 180 星。|Best stars per AI rival, up to 180 across 60 opponents.|AI 60人それぞれの最高星数、合計180まで。|AI 60명별 최고 별 합계, 최대 180개.",
  syncing:
    "连接中断，恢复后自动同步|連線中斷，恢復後自動同步|Offline · Auto-sync on reconnect|再接続時に自動同期|연결 복구 시 자동 동기화",
  syncInfo:
    "断线后计时继续。联网自动恢复服务器进度，离线复习不计分。|斷線後計時繼續。連線自動恢復伺服器進度，離線復習不計分。|The clock keeps running offline. Reconnect to restore server progress. Offline review is unrated.|切断中も時間は進み、再接続で進行を復元。オフライン復習は採点対象外。|연결이 끊겨도 시간은 흐릅니다. 재연결 시 서버 진도가 복원됩니다. 오프라인 복습은 점수에서 제외됩니다.",
  notebook: "离线复习|離線複習|Offline review|オフライン復習|오프라인 복습",
  emptyBook:
    "复盘后自动保存最近 100 题。|復盤後自動儲存最近 100 題。|Review a puzzle to save it here. Up to 100 puzzles.|復習した直近100問を保存します。|복기한 최근 100문제가 저장됩니다.",
  studyHint:
    "按复盘主线练习，其他变化请在对局中验证。|按復盤主線練習，其他變化請在對局中驗證。|Repeat the saved solution. Other lines are only checked in matches.|保存した手順の復習です。別の変化は対戦で確認できます。|저장한 정답 순서로 연습합니다. 다른 변화는 대전에서 확인하세요.",
  nextPuzzle: "下一题|下一題|Next puzzle|次の問題|다음 문제",

  placeIncomplete:
    "定级未完成，请在每题落子|定級未完成，請在每題落子|Incomplete. Play a move in every puzzle.|各問に着手して再挑戦してください|모든 문제에 착수하세요",
  completed: "完赛|完賽|Matches|対戦|대전",
  wins: "胜场|勝場|Wins|勝利|승리",
  correct: "答对|答對|Solved|正解|정답",
  played: "挑战棋士|挑戰棋士|Opponents|対戦相手|상대",
  reviewed: "复盘天数|復盤天數|Review days|復習日数|복기 일수",
  level: "等级|等級|Level|レベル|레벨",
  record: "最近战绩|最近戰績|Recent results|最近の成績|최근 전적",
  tutorial: "试下两题|試下兩題|Try two puzzles|練習 2 問|두 문제 연습",
  capture:
    "黑先，提掉白棋|黑先，提掉白棋|Black to capture White|黒番で白を取る|흑으로 백을 잡으세요",
  tip: "找到白棋最后一口气|找到白棋最後一口氣|Find White’s final liberty|白の最後の呼吸点を探す|백의 마지막 활로를 찾으세요",
  offline: "离线教学|離線教學|Offline tutorial|オフライン練習|오프라인 연습",
  newbie:
    "优先答对，答错后看复盘|優先答對，答錯後看復盤|Aim for accuracy, then review|正解を目指し、復習しよう|정확히 풀고 복기하세요",
  gap: "距离晋级还差|距離晉級還差|Points to promotion|昇級まで|승급까지",

  title: "黑白竞技场|黑白競技場|Go Arena|囲碁アリーナ|바둑 아레나",
  arena: "竞技|競技|Arena|対戦|대전",
  classic: "经典竞技|經典競技|Classic arena|クラシック対戦|클래식 대전",
  relax: "休闲解压|休閒解壓|Zen Crush|リラックス|힐링 놀이",
  offlinePlay: "离线游玩|離線遊玩|Play offline|オフラインで遊ぶ|오프라인 플레이",
  relaxSub: "疯狂提子 · 禅意 · 清洁|瘋狂提子 · 禪意 · 清潔|Blast · Zen · Clean|ブラスト · 禅 · 清掃|블라스트 · 젠 · 클린",
  bots: "挑战|挑戰|Challenge|挑戦|도전",
  quests: "任务|任務|Quests|任務|미션",
  rank: "排行|排行|Ranking|順位|순위",
  me: "我的|我的|Profile|マイページ|내 정보",
  quick: "快速挑战|快速挑戰|Quick match|すぐ対戦|빠른 대전",
  sub: "90 秒 · 10 道题 · 黑先|90 秒 · 10 道題 · 黑先|90s · 10 puzzles · Black first|90秒 · 10問 · 黒番|90초 · 10문제 · 흑선",
  test: "棋力定级|棋力定級|Placement test|棋力測定|기력 테스트",
  adaptive:
    "10 道自适应题，找到适合你的对手|10 道適性題，找到適合你的對手|10 adaptive puzzles to find your level|10問であなたの棋力を測定|맞춤 10문제로 기력 측정",
  practice: "自由练习|自由練習|Practice|自由練習|자유 연습",
  unrated: "不计分|不計分|Unrated|成績対象外|점수 제외",
  rated: "棋力计分|棋力計分|Rated puzzle|棋力対象|기력 반영",
  skill: "动态棋力|動態棋力|Skill rating|現在の棋力|현재 기력",
  cert: "认证棋力|認證棋力|Certified|認定棋力|인증 기력",
  temp: "暂定|暫定|Provisional|暫定|임시",
  daily: "今日任务|今日任務|Daily quests|今日の任務|오늘의 미션",
  weekly:
    "本周完赛天数|本週完賽天數|Days played this week|今週の対戦日数|이번 주 대전 일수",
  active: "今日活跃度|今日活躍度|Daily activity|本日の達成度|오늘의 활동",
  mission: "棋士七日之旅|棋士七日之旅|Seven days of Go|七日間の旅|7일간의 여정",
  game1: "完成一局|完成一局|Finish one match|1局対戦|한 판 완료",
  game2: "完成两局|完成兩局|Finish two matches|2局対戦|두 판 완료",
  look: "复盘一题|復盤一題|Review a puzzle|1問復習|한 문제 복기",
  again: "再战一局|再戰一局|Play again|再戦|다시 도전",
  all: "全部|全部|All|全て|전체",
  ai: "AI 棋士图鉴|AI 棋士圖鑑|AI challengers|AI 棋士図鑑|AI 기사 도감",
  competitors:
    "AI 棋士实力榜|AI 棋士實力榜|AI strength ranking|AI 棋士ランキング|AI 기사 순위",
  stars: "征服星数|征服星數|Stars earned|獲得した星|획득 별",
  starRule:
    "获胜得 1 星 · 胜且答对 8 题得 2 星 · 全对获胜得 3 星|獲勝得 1 星 · 勝且答對 8 題得 2 星 · 全對獲勝得 3 星|Win for 1 star · Win with 8 for 2 · Perfect win for 3|勝利で星1つ · 8問正解で勝つと2つ · 全問正解で勝つと3つ|승리 시 별 1개 · 8개 정답 승리 시 2개 · 전부 정답 승리 시 3개",
  go: "开始|開始|Start|開始|시작",
  back: "返回大厅|返回大廳|Back to arena|ホームへ|로비로",
  my: "我|我|You|自分|나",
  black: "黑先|黑先|Black to play|黒番|흑선",
  pass: "跳过|跳過|Skip|スキップ|건너뛰기",
  leave:
    "退出本局？本局无奖励，已答题目仍计入棋力。|退出本局？本局無獎勵，已答題目仍計入棋力。|Leave without rewards? Rated attempts still count.|報酬なしで退出しますか？棋力の記録は残ります。|보상 없이 나갈까요? 기력 기록은 유지됩니다.",
  solved: "正解|正解|Correct|正解|정답",
  miss: "失误|失誤|Missed|不正解|오답",
  var: "变化图，未命中正解|變化圖，未命中正解|Variation, not the solution|変化図・正解外|변화도 · 정답 아님",
  won: "挑战成功|挑戰成功|Victory|勝利|승리",
  lost: "惜败|惜敗|Defeat|敗北|패배",
  draw: "平局|平局|Draw|引き分け|무승부",
  result: "对局结算|對局結算|Results|対戦結果|결과",
  invalid:
    "未达完赛条件 · 至少在 3 题落子|未達完賽條件 · 至少在 3 題落子|Play moves in at least 3 puzzles for rewards|報酬には3問以上の着手が必要|보상은 3문제 이상 착수 시 지급",
  replay: "复盘|復盤|Review|復習|복기",
  solution: "正解图|正解圖|Solution|正解図|정답도",
  mine: "我的落子|我的落子|My moves|自分の手|내 수",
  promote: "晋级挑战|晉級挑戰|Promotion|昇級試験|승급 도전",
  required:
    "通过所需正确题数|通過所需正確題數|Correct answers needed|合格に必要な正解数|필요 정답 수",
  next: "下一级|下一級|Next rank|次の級|다음 등급",
  newq: "再完成新题|再完成新題|More rated attempts|残りの新規問題|남은 새 문제",
  trial: "定级观察期|定級觀察期|Calibration|調整期間|측정 기간",
  trend:
    "近 30 天棋力|近 30 天棋力|30-day skill history|直近30日の棋力|최근 30일 기력",
  stats: "专项正确率|專項正確率|Accuracy by skill|分野別正解率|유형별 정답률",
  ach: "荣誉展柜|榮譽展櫃|Achievements|勲章|업적",
  shop: "金币商店|金幣商店|Coin shop|ショップ|상점",
  tabInfo: "资料|資料|Profile|プロフィール|정보",
  tabRecord: "战绩|戰績|Record|戦績|전적",
  tabHonor: "成就|成就|Honors|実績|업적",
  tabShop: "商店|商店|Shop|ショップ|상점",
  globalRank: "全球排名|全球排名|Global rank|世界順位|세계 순위",
  winRate: "胜率|勝率|Win rate|勝率|승률",
  totalGames: "总局数|總局數|Total matches|総対局数|총 대국",
  bestStreak: "最高连胜|最高連勝|Best streak|最高連勝|최고 연승",
  owned: "已装备|已裝備|Equipped|装備中|장착 중",
  shopHint:
    "用金币兑换外观，购买后永久拥有并自动装备；重复购买不扣款，外观不影响棋力与胜负。|用金幣兌換外觀，購買後永久擁有並自動裝備；重複購買不扣款，外觀不影響棋力與勝負。|Spend coins on cosmetics. Owned items are permanent and auto-equipped; repurchases are free. Cosmetics never affect rating or results.|コインで外観を購入。購入後は永久に保持・自動装備され、再購入は無料。棋力や勝敗には影響しません。|코인으로 외형을 구매합니다. 구매 후 영구 보유·자동 장착되며 중복 구매는 무료입니다. 외형은 기력과 승패에 영향을 주지 않습니다.",
  achHint:
    "这里只展示你已解锁的荣誉徽章，完成对应挑战即可点亮新徽章。|這裡只展示你已解鎖的榮譽徽章，完成對應挑戰即可點亮新徽章。|Only the honors you have unlocked are shown here. Complete challenges to light up new medals.|解除済みの勲章だけを表示します。条件を達成して新しい勲章を獲得しましょう。|해금한 훈장만 표시됩니다. 조건을 달성해 새 훈장을 획득하세요.",
  noHonor:
    "尚未解锁荣誉徽章，完成第一场有效 AI 对战后点亮第一枚。|尚未解鎖榮譽徽章，完成第一場有效 AI 對戰後點亮第一枚。|No medals yet. Finish your first valid AI match to earn one.|まだ勲章がありません。最初の有効なAI戦を完了して獲得しましょう。|아직 훈장이 없습니다. 첫 유효 AI 대전을 완료해 획득하세요.",
  honorGuide: "全部荣誉与解锁条件|全部榮譽與解鎖條件|All honors & requirements|全勲章と解除条件|모든 훈장과 해금 조건",
  condDebut: "首次完成有效 AI 对战|首次完成有效 AI 對戰|Finish a valid AI match|有効なAI戦を初めて完了|유효 AI 대전을 처음 완료",
  condReview: "首次完成一次有效复盘|首次完成一次有效復盤|Complete your first valid review|有効な復習を初めて完了|유효 복기를 처음 완료",
  condVictory: "首次在 AI 对战中获胜|首次在 AI 對戰中獲勝|Win an AI match|AI戦で初めて勝利|AI 대전에서 처음 승리",
  condCollector: "累计获得 3 颗挑战星|累計獲得 3 顆挑戰星|Earn 3 challenge stars in total|挑戦の星を累計3つ獲得|도전 별 누적 3개 획득",
  condPerfect: "单场 10 题全对并战胜 AI|單場 10 題全對並戰勝 AI|Win a match with 10 of 10 correct|10問全問正解で勝利|10문제 모두 정답으로 승리",
  condFriends: "挑战过 3 位不同的 AI 棋士|挑戰過 3 位不同的 AI 棋士|Challenge 3 different AI rivals|3人の異なるAI棋士に挑戦|서로 다른 AI 기사 3명에게 도전",
  condGraduate: "完成新手七章|完成新手七章|Complete all 7 newbie chapters|初心者7章を完了|초보자 7장 완료",
  condGrove: "首批 3 位 AI 棋士全部达到三星|首批 3 位 AI 棋士全部達到三星|Reach 3 stars with the first 3 rivals|最初の3人のAIをすべて3つ星に|처음 3명 AI 모두 3별 달성",
  condHonor:
    "首次晋级到该段位解锁专属头像框与称号，可在头像装扮中佩戴|首次晉級到該段位解鎖專屬頭像框與稱號，可在頭像裝扮中佩戴|Unlocked on first promotion to this dan; wear its frame and title from Avatar|その段位に初めて昇段すると専用額縁と称号を解除。アバター設定から装着できます|해당 단에 처음 승급하면 전용 테두리와 칭호 해금. 아바타 설정에서 착용합니다",
  condRank: "首次晋级到对应级别时颁发|首次晉級到對應級別時頒發|Awarded on first promotion to that rank|その級・段に初めて昇級すると付与|해당 등급에 처음 승급하면 지급",
  milestoneBadge: "里程碑勋章|里程碑勳章|Milestone medals|マイルストーン勲章|마일스톤 훈장",
  choose:
    "选择测试起点|選擇測試起點|Choose your starting point|開始レベル|시작 레벨 선택",
  testRule:
    "限时 5 分钟 · 前 30 道有效新题校准棋力|限時 5 分鐘 · 前 30 道有效新題校準棋力|5 minutes · First 30 fresh attempts calibrate your rank|5分間 · 最初の30問で棋力調整|5분 · 첫 30문제로 기력 조정",
  illegal: "此处不可落子|此處不可落子|Illegal move|着手禁止|착수 불가",
  empty:
    "未见题不足，暂无法挑战|未見題不足，暫無法挑戰|Not enough unseen puzzles|未出題の問題が足りません|새 문제가 부족합니다",
  error:
    "连接中断，请重试|連線中斷，請重試|Connection lost. Retry.|接続エラー。再試行|연결 오류. 다시 시도",
  retry: "重新连接|重新連線|Reconnect|再接続|다시 연결",
  help: "玩法|玩法|How to play|遊び方|게임 방법",
  rules:
    "你执黑。点击交叉点，白棋自动应手。完整解对一题得 1 分。答错或跳过进入下一题。至少在 3 题落子才有对战奖励。|你執黑。點交叉點，白棋自動應手。完整解對一題得 1 分。答錯或跳過進入下一題。至少在 3 題落子才有對戰獎勵。|Play Black on an intersection. White replies automatically. Finish a puzzle for 1 point. A mistake or skip advances. Play at least 3 puzzles for rewards.|黒番で交点をタップ。白は自動応手。正解で1点。不正解かスキップで次の問題へ。報酬には3問以上の着手が必要です。|흑으로 교차점을 누르세요. 백은 자동 응수합니다. 정답은 1점, 오답이나 건너뛰기는 다음 문제로 넘어갑니다. 보상은 3문제 이상 착수 시 지급됩니다.",
  reward:
    "今日剩余奖励局数|今日剩餘獎勵局數|Rewarded matches left today|本日の報酬残り対局|오늘 남은 보상 대전",
  done: "已完成|已完成|Complete|達成|완료",
  opponents:
    "挑战不同棋士|挑戰不同棋士|Meet different opponents|異なる棋士に挑戦|다른 기사에게 도전",
  after:
    "复盘后再战一局|復盤後再戰一局|Play after reviewing|復習して再戦|복기 후 다시 대전",
  max: "已达认证上限|已達認證上限|Highest available rank|最高認定段位|최고 인증 등급",
  late: "本局结束|本局結束|Session ended|終了|종료",
  life_death: "死活|死活|Life & death|死活|사활",
  tesuji: "手筋|手筋|Tesuji|手筋|맥점",
  capturing_race: "对杀|對殺|Capturing race|攻め合い|수상전",
  endgame: "官子|官子|Endgame|ヨセ|끝내기",
  opening: "布局|布局|Opening|布石|포석",
  other: "综合|綜合|Mixed|総合|종합",
  debut: "初登棋场|初登棋場|First match|初対戦|첫 대전",
  review: "细看一手|細看一手|Study a move|一手の研究|한 수 연구",
  victory: "首胜|首勝|First win|初勝利|첫 승리",
  collector: "摘星者|摘星者|Stargazer|星集め|별 수집가",
  friends: "棋逢三友|棋逢三友|Three rivals|三人の好敵手|세 라이벌",
  perfect: "完美一局|完美一局|Perfect win|完全勝利|완벽한 승리",
  graduate: "初代棋士|初代棋士|Pioneer|初代棋士|초대 기사",
  grove: "竹林征服者|竹林征服者|Grove master|竹林の覇者|대나무 숲 정복자",
  frame: "竹叶头像框|竹葉頭像框|Bamboo frame|竹の額縁|대나무 테두리",
  jade: "青瓷棋子|青瓷棋子|Celadon stones|青磁の石|청자 바둑돌",
  night: "夜雨棋盘|夜雨棋盤|Night board|夜の盤|밤 바둑판",
  frost: "霜雪头像框|霜雪頭像框|Frost frame|霜雪の額縁|서리 테두리",
  sunset: "赤霞头像框|赤霞頭像框|Sunset frame|赤霞の額縁|노을 테두리",
  dragon: "云龙头像框|雲龍頭像框|Cloud dragon frame|雲龍の額縁|운룡 테두리",
  starlight: "星辉头像框|星輝頭像框|Starlight frame|星輝の額縁|별빛 테두리",
  obsidian: "墨玉棋子|墨玉棋子|Ink jade stones|墨玉の石|묵옥 바둑돌",
  amber: "琥珀棋子|琥珀棋子|Amber stones|琥珀の石|호박 바둑돌",
  ivory: "象牙棋子|象牙棋子|Ivory stones|象牙の石|상아 바둑돌",
  sandal: "檀木棋盘|檀木棋盤|Sandalwood board|檀木の盤|자단 바둑판",
  maple: "秋枫棋盘|秋楓棋盤|Autumn maple board|紅葉の盤|단풍 바둑판",
  galaxy: "星夜棋盘|星夜棋盤|Starry night board|星夜の盤|별밤 바둑판",
  equip: "装备|裝備|Equip|装備|장착",
  showGear: "展开全部可购买外观|展開全部可購買外觀|Show all items for sale|販売中の全外観を表示|판매 중인 모든 외형 펼치기",
  hideGear: "收起未购买外观|收起未購買外觀|Hide unpurchased items|未購入の外観を折りたたむ|미구매 외형 접기",
  noOwnedGear: "尚未购买外观，展开后可以查看全部可购买的头像框、棋子和棋盘。|尚未購買外觀，展開後可以查看全部可購買的頭像框、棋子和棋盤。|No cosmetics yet. Expand to see all avatar frames, stones and boards available.|まだ外観を購入していません。展開すると購入可能な額縁・碁石・盤を確認できます。|아직 구매한 외형이 없습니다. 펼치면 구매 가능한 모든 외형을 볼 수 있습니다.",
  framesGroup: "头像框|頭像框|Avatar frames|額縁|아바타 테두리",
  stonesGroup: "棋子|棋子|Stones|碁石|바둑돌",
  boardsGroup: "棋盘|棋盤|Boards|碁盤|바둑판",
  calm: "稳健|穩健|Steady|堅実|안정형",
  fast: "快攻|快攻|Fast|速攻|속공",
  steady: "均衡|均衡|Balanced|均衡|균형",
};
export const translate = (i: number) => (k: string) =>
  (copy as Record<string, string>)[k]?.split("|")[i] ?? k;
