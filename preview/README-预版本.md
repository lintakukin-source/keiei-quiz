# 経営の惑星 会员系统预版本（不上线）

原线上版 v2026-12-18.37 锁定不动，本副本未推送 GitHub。

## 本地预览
```bash
cd ~/workspace/keiei-gpt-edit/preview-membership
python3 -m http.server 8765
# 浏览器打开 http://localhost:8765/
```
页面左下角有「预版本 · 未上线」标识。会员状态存浏览器 localStorage（key `keieiMemberPreview`），清掉即重置演示。

## 已实现
- 三层身份：游客核心=免费、不存数据（sessionStorage）、排行榜/「我的」须登录、每日限量刷题80题/学卡30张超限弹窗引导注册；注册免费存档上榜；会员全解锁。
- 免费：戦略/組織/市場刷题+知识卡，种树/路灯/排行榜/参观/默认头像/签名免费。
- 会员：高階理論/発展理論/補足理論/文献・統計四板块、背诵双模式（遮盖+有声）、错题集、自主上传头像、会员标识👑、定制化数据报告、未来星球海の惑星/天空の城（只名字）。
- 板块锁定魅力说明卡（刷题定向列表+山星目录+点卡拦截），文案按定版。
- 会员页（定版样片）：MEMBER徽章六行权益、三档价格、开发者微信 TSlinzx + 二维码（`assets/wechat-qr.jpg`，源图裁切）、激活码输入。
- 拉新页：朋友圈金卡固定文案得1个月、小红书红卡灵感公式+必带标签得永久，均带复制按钮、无配图、无威胁句。
- 激活码演示：兑换叠加时长、到期日显示、到期前7天提醒条+信箱提醒、早鸟锁价标记记账号。
- 站内信箱：「我的」入口+未读红点，开通/续费/到期/新功能说明书，本地已读。
- 会员状态结构 `profiles.progress.__member = {plan,expiresAt(0=永久),earlyBirdLock,source,updatedAt}`，预版本 localStorage 演示，`saveMember()` 已预留云同步接口（bridge.savePrefs）。
- 指定永久会员名单配置位：`planets-member.js` 的 `PERMANENT_ACCOUNTS`（未定，留空）。

## 演示码（每类5个，清单亦见 demo-codes.json）
- 月卡30天：KEIEI-N4JB-KQQY / KEIEI-JN61-3AKG / KEIEI-8KJ1-VHTF / KEIEI-BV70-NLV9 / KEIEI-NM1E-AFPZ
- 早鸟考季卡90天：KEIEI-AKV6-3YG7 / KEIEI-0XR4-J8NW / KEIEI-C78Z-XZMI / KEIEI-QV8Z-SP7S / KEIEI-IEOC-ABKD
- 拉新1个月：KEIEI-R37L-4ZH6 / KEIEI-7V02-HONC / KEIEI-ED4L-WZ1P / KEIEI-I1VH-EK4X / KEIEI-3PEF-ADCQ
- 永久：KEIEI-W65S-0UE7 / KEIEI-HPS4-VOOC / KEIEI-OV32-VBV0 / KEIEI-VZDX-UJ76 / KEIEI-TVY2-TL7R

## 正式上线待办
1. 激活码存 Supabase 服务端表核销（一次性、绑账号），绝不进公开前端；现有 `planets-codes.js` 哈希方案仅作参考，正式版不用演示码。
2. 指定永久会员名单（昵称/邮箱）确定后直接设置账户，无标识。
3. 二维码正式图确认（现为源图裁切版）。
4. __member 云同步合并规则（取到期日晚者、earlyBirdLock 并集）、信箱上云、冻结机制后台（页面不写）。
5. 上线时升版本号、同步 BUILD_VERSION/version.json，本地验证后推送。

## 金币商城设计稿（不上，用户决定等用户多再做）
树/灯5币、旗1000币、签到3币、连签7天20币；充值微信手动码 ¥6=300/¥18=1000/¥30=1800；会员送币月卡300/早鸟1000/续费300/朋友圈100/小红书1000；会员学习1.5倍币、商城8折。金币只买装饰，不买树灯旗。
