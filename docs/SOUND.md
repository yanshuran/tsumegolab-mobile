# Go Arena 声音设计 · 1.3.0

目标是清脆、有层次的轻国风声音：短提示音负责操作确认，音乐负责氛围，解压环境音负责持续背景。所有声音由 Web Audio 本地合成，不请求远程音乐服务，也不使用商业歌曲或音效采样。

## 背景音乐

| 曲目     | 速度   | 声音与场景                                                     |
| -------- | ------ | -------------------------------------------------------------- |
| 樱庭对弈 | 76 BPM | D 宫五声音阶、拨弦式包络、低音和延迟回声；大厅、竞技、狂暴模式 |
| 竹影听风 | 56 BPM | C 宫五声音阶、慢起音、更多留白；禅意模式                       |
| 星海落子 | 66 BPM | F 宫五声音阶、高音钟琴泛音；清洁模式                           |

三曲均使用 32 拍原创乐句循环；可自动随场景切换或手动固定曲目。对局音乐相对大厅降至 42%，禅意 48%，解压其他玩法 62%；打开设置或弹窗时再降至 35%。切换曲目时对旧音符做短淡出。

## 交互音效

| 事件                | 声音                               |
| ------------------- | ---------------------------------- |
| 按钮                | 约 55ms 木质短击，限制连续触发频率 |
| 打开窗口            | 两个上行清音                       |
| 关闭窗口            | 两个下行短音                       |
| 页面切换            | 轻柔五度上行                       |
| 落子                | 短促陶瓷接触声                     |
| 正确 / 错误         | 上行双音 / 克制的低音，无尖锐蜂鸣  |
| 开始                | 三音上行                           |
| 奖励                | 四音递进，尾音延长                 |
| 太极风暴            | 低频下落配上行泛音                 |
| 清洁完成 / 挑战结束 | 四音完成提示                       |

点击由统一 DOM click 监听处理，键盘激活也生效；棋盘手势不触发按钮音。试听按钮跳过通用点击声。已禁用按钮不发声。

## 设置与生命周期

右上角喇叭按钮打开声音设置：总开关、总音量、背景音乐、音效、环境声、曲目和单项试听。初始总音量 70%、音乐 30%、音效 60%、环境声 35%，所有设置本地保存。页面加载不会自行创建音频上下文，首次用户操作后才启动。

大厅与解压声音共用同一个 AudioContext，经独立音量通道、总音量和动态压缩器输出。总静音包含所有声音；解压专属设置里的「棋子与环境声」仅控制它自己的材质音和自然声，背景音乐由全局设置控制。环境声需两个相应开关及音量均允许。

网页隐藏或原生 App 进入后台时暂停整个音频上下文；返回后恢复。解压计时在声音设置打开期间暂停，真实竞技计时不因设置窗口暂停。声音窗口支持 Escape、焦点循环和 Android 返回键。

## 验证

- 单元检查设置边界、静音状态持久化、曲目选择、音符频率/音量范围。
- 浏览器检查首次操作前无 AudioContext、操作后运行、总静音增益接近零、跨刷新设置保留、解压共享主音量、后台暂停恢复和设置期间计时暂停。
- 离线合成试听 WAV 验证峰值小于 1 且有非零信号，未产生数字削波。试听为音乐片段和提示音合集，非生产混音的实时录音。
- 手机扬声器听感、耳机平衡及系统音频焦点仍需真机试听微调。


## 1.4.2

Restored the original synthesized scene music and removed the imported recording and its playback option. Stored `karma` selections fall back to automatic scene music; mute and volume preferences are preserved.

Both blast and other relaxation modes use `materialSound.ts`: ceramic dry debris, ice high-frequency shards, jade sustained resonance, gold staggered metallic clinks, jelly descending pops, lava low rumble. Blast now forwards the selected material rather than playing one fixed explosion. Selecting a material previews its sound when local and global sound are enabled.
