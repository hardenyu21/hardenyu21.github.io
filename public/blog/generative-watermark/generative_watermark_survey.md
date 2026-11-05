# 生成模型水印：从图像到视频

**学术综述与重点论文精读 · 文献核实至 2026-11-04**

生成模型水印的核心问题，是让一段信息经过“生成—传播—编辑”后仍可被可靠读出。图像工作已经形成初始噪声编码、生成器参数调制、latent 注入和输出端水印等路线；视频进一步引入时间压缩、帧对应关系、长时生成与跨镜头聚合。理解这些方法，最好先看它们建立了怎样的写入—读出通道，再看用了什么网络或密码学编码。

本文聚焦**生成内容中的不可见水印**，覆盖 diffusion / flow matching 与 autoregressive 图像生成，以及视频生成。通用图像、视频后处理方法作为必要对照；模型所有权触发器、训练集防盗、可见 Logo 与文件元数据签名不作为主体。重要论文展开到算法、关键实验和适用条件，较新的预印本另行标明；不把产品宣传当学术证据，不把局部实验结果外推为普遍保证。

<div class="reading-route"><strong>阅读路线</strong><p>先读第 1–3 节建立概念 → 第 4 节理解图像方法 → 第 5 节看视频特有问题 → 第 6 节看近期变化 → 第 7–8 节比较与评测。直接看结果可跳到<a href="#robustness">鲁棒性速查</a>；全部40篇的评测设置、代表数值、画质和开销集中在文献卡片中。</p></div>

[TOC]

## 1. 先明确：水印到底证明什么 {#foundations}

### 1.1 四种任务不能共用一个“准确率”

|任务|输入与输出|合理的主要指标|容易混淆的地方|
|---|---|---|---|
|水印检测（zero-bit）|输入内容与系统密钥，输出是否存在该水印|固定 FPR 下的 TPR、ROC/AUC|检测成功不等于恢复出了任意 message|
|消息恢复（multi-bit）|输入内容，输出未知的 bit 串|BER、完整 message 恢复率、拒绝率|平均 bit accuracy 高，不等于整条消息正确|
|用户／模型溯源|提取指纹后查询注册库，或在候选指纹中匹配|正确归属率、误归属率、开放集拒绝率|必须交代候选数，以及是否知道待验证的目标指纹|
|篡改定位／多来源分解|输出受影响区域、帧或多个来源|定位精度、召回、时间／空间分辨率|鲁棒水印要保留身份，脆弱水印要感知修改，两者目标不同|

把水印用于责任追溯，需要的不仅是“检测到 AI”：还需要可信的 ID 分配、密钥管理、拒绝陌生内容的规则，以及对伪造／移植攻击的防御。水印命中提供的是**与某个发行系统关联的证据**，不能独立证明视频叙述真实、账号操作者身份或法律责任；未检出也不能推出内容真实拍摄。

### 1.2 用一条通信链理解所有方法

设消息为 $m\in\{0,1\}^{B}$，密钥为 $k$，内容条件为 $c$，生成随机性为 $r$。写入器产生内容，攻击或传播过程记作 $A$，读出器估计消息：

$$x_w=G_{\theta,k}(c,r,m),\qquad y=A(x_w),\qquad \widehat m=R_k(y).$$

后处理方法把第一步换成 $x=G_\theta(c,r)$、$x_w=W_\phi(x,m)$。这里有三个可以独立改进的对象：**编码**把消息映射为有冗余的符号；**载体**决定这些符号以什么形式进入内容；**读出器**把受损观测变成符号置信度，再纠错。密钥随机化不等于纠错，纠错也不能解决一个完全不可观测的通道。

<div class="pipeline"><div><b>Message</b><span>ID／任意 bit 串</span></div><i>→</i><div><b>编码与写入</b><span>冗余、密钥、载体</span></div><i>→</i><div><b>生成与传播</b><span>VAE、压缩、编辑</span></div><i>→</i><div><b>同步与读出</b><span>配准、软信息、纠错</span></div></div>

这是本文的统一教学框架，不代表某篇论文使用了完全相同的模块。

### 1.3 Diffusion 中有两个不同的 latent

在常见 latent diffusion 中，初始高斯噪声 $z_T$ 经过采样器得到最终内容 latent $z_0$，再由 VAE decoder $D$ 变成图像／视频。收到成片后，VAE encoder $E$ 得到 $\widehat z_0=E(y)$；进一步做扩散反演才得到 $\widehat z_T$。

$$z_T\ \xrightarrow{\text{sampling}}\ z_0\ \xrightarrow{D}\ x,
\qquad y\ \xrightarrow{E}\ \widehat z_0\ \xrightarrow{\text{inversion}}\ \widehat z_T.$$

**VAE encode 不是扩散反演。** $E(D(z_0))$ 通常也不等于 $z_0$：有损压缩、量化和分布变化都会产生偏差。噪声水印通常需要走到 $\widehat z_T$，生成器微调方法通常训练一个从 RGB 直接读 message 的网络；近期也有直接从重新编码 latent 读出的路线。本文统一用 $z_T$ 表示噪声端；个别 flow-matching 论文的时间方向记号相反，比较时看含义而不是下标。

## 2. 方法地图：写入位置与学习方式 {#map}

|路线|写入位置|典型读出|代表工作|主要成本或条件|
|---|---|---|---|---|
|输出端水印|已生成 RGB 图像／视频|训练过的 RGB extractor|HiDDeN、TrustMark、WAM、Video Seal、Pixel Seal、VINE|额外写入网络；优点是与底座解耦|
|初始噪声编码|生成前的 $z_T$|VAE encode + 反演 + 统计检验／解码|Tree-Ring、Gaussian Shading、PRC、VideoShield、VideoMark、SIGMark|写入较轻；反演、同步和密钥方案往往更复杂|
|VAE decoder 水印|最终 latent 到 RGB 的映射|训练过的 RGB extractor|Stable Signature、WOUAF、LVMark、SPDMark|需要训练；通常不需要生成主干反演|
|去噪主干权重水印|U-Net／其他生成主干的参数|训练过的 RGB extractor|AquaLoRA|训练与模型分发成本；比独立后处理模块更深入生成器|
|采样中 latent 注入|去噪过程中的 latent|已学习的 extractor 或其他匹配器|CLaW、SAMP 等|冻结主干不代表整个系统从未训练；反馈可能增加推理成本|
|AR 采样水印|离散 token／bit 的采样分布|重新 tokenize 后做统计检验|WMAR、BitMark|关键是 token 往返一致性与空间同步|

**“用了生成模型”与“给生成过程加水印”不是一回事。** VINE 用生成先验构建水印写入器，但接收一张已有图像做嵌入；COVER 用视频 VAE 作为先验，也可处理已有视频。这与只在生成器初始噪声中写入的 VideoShield 属于不同接口。

**Training-free 至少要拆成三问：** 是否训练生成主干，是否训练水印 encoder／extractor，是否每张图／每条视频执行优化。Tree-Ring 和 Gaussian Shading 不训练水印网络；OSI 不需要重新训练写入器，但训练了读出网络；CLaW 冻结生成主干，仍依赖预训练水印 codec。逐样本优化虽然不更新模型参数，也不能被当成零开销。

### 2.1 三条阅读主线

- **恢复什么表示：** Tree-Ring → Gaussian Shading → PRC → OSI。由噪声图案匹配，走向带码字的符号恢复，再到只学习任务所需的符号。
- **怎样把写入成本摊到训练：** Stable Signature → WOUAF／AquaLoRA → LVMark／SPDMark。由固定签名走向可变 message，再处理视频的时间一致性与帧级指纹。
- **怎样处理错位：** WAM／SyncSeal → VideoMark → SIGMark。空间局部来源、几何配准、时间序列匹配、因果 VAE 分组是相关但不同的问题。

## 3. 三个基础问题：分布、纠错、盲提取 {#principles}

### 3.1 “保持分布”到底保持了什么

Gaussian Shading 类方法把等概率 bit 映射到等概率高斯区间。最简单的单 bit 写法是：

$$z_i=(2b_i-1)|g_i|,\qquad g_i\sim\mathcal N(0,1).$$

若 $b_i$ 真正独立且均匀，正、负半高斯混合后仍是标准高斯。但**固定 message、固定 key 下的条件分布**和**对随机化取平均的分布**是不同对象。使用流密码或 PRC 时，还要区分信息论的完全相同与计算上的不可区分。只检查均值、方差或单坐标直方图，并不能证明高维联合分布没有改变。

分布保持不要求同 seed 的 watermarked 图像与 clean 图像逐像素相同。两次采样可以生成不同而同样高质量的图像。对初始噪声改写，FID／生成质量与多样性是必要维度；对同一图像加小残差，PSNR、LPIPS 更直接；对编辑模型，还要保留编辑成功率。不能拿不同任务的“保真”指标相互替代。[Gaussian Shading](#paper-gaussian_shading) [PRC](#paper-prc)

### 3.2 加密、纠错和认证分别负责什么

|组件|解决的问题|没有自动解决的问题|
|---|---|---|
|流密码／伪随机掩码|隐藏重复结构，生成带 key 的随机化映射|反演误差、删帧后的索引错位|
|重复码／ECC|在一定错误或擦除范围内恢复消息|所有副本相关失效；几何错位导致读到别的位置|
|PRC|兼顾可纠错结构与无 key 观察者难以区分码字的目标|任意攻击下的恢复；任意参数下的密码学安全|
|MAC／签名／注册表|验证消息来源或绑定发行记录|阻止合法水印被搬到另一份内容|
|同步码／定位信号|恢复空间、时间坐标或片段边界|把已经消失的内容信息重新生成出来|

例如重复 bit $r$ 与密钥流 $s$ XOR 后受到符号错误 $e$，再 XOR 同一 $s$，得到的是 $r\oplus e$。流密码没有替你纠错，也不会像某些分组密码工作模式那样把一个错误扩散至整块；真正的纠错来自后续投票或 ECC。若错的是坐标，解密使用了错误位置的 $s$，性质就完全不同。

### 3.3 “Blind”需要列出接收端实际知道什么

一个方法可能不需要 clean 图像，却仍需要已注册的目标 message、每视频模板或原始帧数；另一个方法能直接读出未知 message，但仍要使用模型、密钥集合和固定码长。应明确区分：

1. **无 clean 参考**：不需要原始未加水印内容。
2. **未知 payload 解码**：不把正确 message 作为输入或候选答案直接提供给 reader。
3. **未知生成信息**：不需要原 prompt、seed 或完整生成轨迹。
4. **未知边界／坐标**：不知道原裁剪位置、原帧号、chunk 边界，需自行同步。

后文对 VideoMark、SIGMark、SPDMark 分别说明这些条件。框架图上写一个“decoder”并不足以证明四种 blind 条件都满足。

## 4. 图像生成：重点论文精读 {#image}

### 4.1 Stable Signature：把固定指纹写进 decoder {#read-stable}

**研究问题。** 生成服务能否让每次输出自动带有签名，而不用每张图再调用一个独立 embedder？Stable Signature 将写入行为根植于 latent diffusion 的 VAE decoder。[ICCV 2023 论文与资源](#paper-stable_signature)

**训练分成两步。** 先通过已有图像训练水印 encoder 与 extractor，让 extractor 能在攻击后识别 bit；再保留这个 extractor，微调生成模型的 VAE decoder，使它对不同内容 latent 的输出都含同一目标签名。去噪主干保持不动。第二阶段可以理解为：

$$\min_{\theta_D}\;\mathbb E_z\big[\mathcal L_{\rm msg}(R(D_{\theta_D}(z)),m_*)+\lambda\mathcal L_{\rm image}(D_{\theta_D}(z),D_{\theta_D^0}(z))\big].$$

此式概括其学习目标，省略具体损失实现。固定的 $m_*$ 被 decoder 学会；读出时从 RGB 直接提取 bit，或与预登记签名比较。它无需重建生成 seed，也无需扩散反演。

**为什么能工作。** 写入器与 reader 通过训练建立了通道；保真约束控制 decoder 对图像的改变。解码器本就是所有生成内容的必经之路，因此固定签名可以在不同 prompt 上复用。它不是“VAE 天然会保存任意 bit”，而是专门训练了这个性质。

**实验怎样读。** 原文既评估模型来源检测，也做多用户指纹归属实验，说明动机不只限于内容检测。要同时看低误报阈值、用户候选数量和攻击后的表现。固定签名 decoder 与“同一个模型每个请求直接换任意 message”不是同一种接口；大量用户部署要计算 decoder／适配器分发与管理成本。

**适用边界。** 拿到模型并能替换 VAE 的攻击者可以绕开这个特定组件；所以黑盒生成服务和开放权重分发的威胁模型不能混用。对视频迁移还需要考虑 3D decoder、时间一致性与攻击增强，不能仅把图像 decoder 微调权重复制过去。

### 4.2 Tree-Ring：在噪声 Fourier 域放可匹配结构 {#read-tree}

**核心设计。** 在生成前对初始噪声做 FFT，在选定频域区域替换为 key 对应的图案，再逆变换，随后正常生成。论文比较 zeros、random 和 rings 图案；同半径环上的共同结构旨在增强某些变换下的可识别性。[NeurIPS 2023 原文](#paper-tree_ring)

**读取不是对 RGB 做 FFT。** 它先把图像编码回 latent，再做扩散近似反演，得到估计初始噪声；然后在相同 Fourier 区域与 key 匹配：

$$d(y,k)=\frac{1}{|M|}\sum_{i\in M}|\mathcal F(\widehat z_T)_i-k_i|.$$

低距离表示更接近目标指纹。论文另给出统计检验；官方实现有距离与 p-value 两条路径，复现要说明使用哪条。Rings 是一种指纹检测设计，不宜直接当成“任意 B-bit 全部读出”的结果。

**为什么有效。** 写入与读取回到相同的载体坐标系，多个频域位置联合提供证据。它不要求反演完全精确，只要求误差没有淹没匹配结构。环的对称性是设计直觉，最终像素攻击还要经过 VAE 和反演，不能据此声称对所有图像旋转都严格不变。

**关键证据。** 原论文 Stable Diffusion / Rings 表中，clean TPR@1% FPR 为 1.000，表列 adversarial 汇总 TPR 为 0.694、AUC 为 0.975。这组数字的意义在于：高 AUC 与严格阈值下的成功率不是一回事；它没有测出“97.5% 的 message 完整恢复”。

**RingID 的推进。** RingID 进一步研究多个 key 的区分、频域设计与识别鲁棒性。它适合放在“候选身份识别”路线里理解，不能仅因题名出现 multi-key 就等同于无参考的任意 payload 解码。本轮未确认其正式录用，单列为预印本。[RingID](#paper-ringid)

### 4.3 Gaussian Shading：让 bit 决定高斯采样区间 {#read-gs}

**相对 Tree-Ring 改了什么。** 它把 message 直接映射为高斯采样区间，而不是替换一块 Fourier 图案。payload 先重复展开，再经随机化；若每个坐标携带 $\ell$ 位，合成整数 $a\in\{0,\ldots,2^\ell-1\}$，用标准高斯 CDF $\Phi$：

$$u\sim U(0,1),\qquad z=\Phi^{-1}\!\left(\frac{a+u}{2^\ell}\right),\qquad \widehat a=\lfloor2^\ell\Phi(\widehat z)\rfloor.$$

$\ell=1$ 就对应正、负半高斯。每个区间等概率，提供了分布保持论证的基础。[CVPR 2024 原文](#paper-gaussian_shading)

**完整链路。** message → 重复／随机化 → 区间采样 → 正常生成；图像 → VAE encode → DDIM inversion → 区间判决 → 去随机化 → 多数投票。论文中的 watermark diffusion 指消息的复制展开，并非又执行一次生成去噪。

**它为何能承受误差。** 对符号编码，不必把每个噪声数值精确恢复，只需足够多副本仍落在正确半轴。绝对值接近零的位置更容易翻转；重复率越大，单位消息占用载体越多。如果错误相关，收益会低于独立二项模型的预测。因此容量、鲁棒性与视频长度必须一起报告。

**实验与论证的边界。** 论文在多个 Stable Diffusion 版本上测试常规与去除攻击，并同时讨论检测和溯源。“performance-lossless”针对特定随机化条件下的生成分布，不等于每个 seed 的画面都不变，也不等于任意裁剪后坐标仍然对齐。经典方案的 per-image 随机化材料及验证搜索成本也是部署问题。

**Gaussian Shading++。** 后续工作用双通道设计，把伪随机化所需的随机 seed 通过 PRC 一起传递，目标是在固定系统 key 下减少逐图密钥管理。重要变化是“随机化信息如何被接收端取得”，不是简单换一个更强的流密码；它仍需建立可用的反演通道。[GS++ 原文](#paper-gs_plus)

### 4.4 PRC Watermark：把隐蔽性与纠错放进同一个码 {#read-prc}

**研究问题。** 普通纠错码有结构，可能使含水印噪声容易被区分；完全随机串又没有可利用的纠错关系。PRC（pseudorandom error-correcting code）试图同时满足：有 key 的接收者能检测／解码，无 key 的有效计算攻击者难以区分码字与随机串。[ICLR 2025 原文](#paper-prc)

随机化码字 $c=\mathrm{Encode}_k(m;\rho)$ 被映射为噪声符号：

$$z_T=(2c-1)\odot|\epsilon|,\qquad\epsilon\sim\mathcal N(0,I).$$

生成阶段无需训练水印网络；检测先恢复近似噪声，再利用隐藏校验关系。论文实现使用 LDPC 类 PRC 并支持 soft decisions；zero-bit Detect 和多 bit Decode 是两个不同任务，Decode 更困难、成本也更高。

**为什么 soft information 重要。** 反演值的正负给出硬判决，距离零的大小还提供置信度。将全部坐标先压成 0/1，会丢掉“这个符号很不确定”的信息。软译码利用多个校验关系共同解释受损码字，而非简单逐位匹配。原论文还使用比朴素 DDIM 更精细的反演方案；不能把其结果全归功于“换了纠错码”。

**实验支持什么。** 论文在 SD2.1 上比较生成质量、攻击后的检测与多 bit 编码；报告了攻击下可用的 512-bit 配置，以及无攻击时更高容量。它们不是同一个强攻击协议下的统一容量承诺，也不是对现代视频 VAE 的证明。

**2026 年必须补看的安全更新。** USENIX Security 2026 对实用 LDPC-PRC 的具体构造和参数提出了区分与其他攻击，并给出防御建议。其结论约束了“理论上不可检测”在实用参数下的解读：应核对代码实例、样本访问条件和安全级别，不能仅引用最初定义便声称实现达到 128-bit 安全。该分析也不等价于证明所有未来 PRC 构造都不可能安全。[密码分析原文](#paper-ldpc_security)

### 4.5 WOUAF 与 AquaLoRA：同一个训练框架承载多个身份 {#read-aqua}

Stable Signature 主要学习固定签名；WOUAF 使用由用户 fingerprint 控制的权重调制，让模型输出与用户身份关联。它展示了“模型分发—输出指纹—用户归属”的完整问题，而非只判断有没有标记。[WOUAF · CVPR 2024](#paper-wouaf)

**AquaLoRA 将写入推进到去噪主干。** 第一阶段在冻结 VAE 的 latent 中训练 message encoder 和 RGB reader：message 生成与内容无关的 latent 残差，解码后应可恢复；质量参照是 VAE 重建，避免要求水印网络顺便补偿 VAE 本身的损失。第二阶段用 LoRA 让 U-Net 学到这类水印偏移。[AquaLoRA · ICML 2024](#paper-aqualora)

消息条件通过低秩更新中的 scaling matrix 进入：

$$\Delta W(m)=A\,S(m)\,B,\qquad W_m=W+\alpha\Delta W(m).$$

训练时随机采样 message；使用时换 $S(m)$ 就能改变 payload，不必为每条新消息重训。Prior Preserving Fine-Tuning 用冻结原模型的预测作为参照，约束适配器在学习水印时不要把整个模型拉向有限训练数据的分布。

**为什么比单独改 VAE 更深入。** 替换 VAE 不再直接删除全部写入路径；水印已经被学入去噪模型。这改善了某一类白盒绕过方式，但“合并进权重”不是不可移除证明，仍需测试微调、模型合并、蒸馏和重生成。

**实验应看消融而非只看最后一列。** 读原文时重点对照 latent watermark 预训练、scaling matrix、prior-preserving 目标，以及不同 sampler、VAE 与定制模型；这些实验分别回答载体可学习、消息可变、生成质量和迁移能力。对视频借鉴的是训练结构，不是未经验证的图像权重可直接复用。

### 4.6 WMAR 与 BitMark：AR 图像不是“直接套 LLM 水印” {#read-ar}

AR 图像模型从离散 token 或 bit 流生成图像，似乎可以对采样概率施加 key 控制偏置，再统计符合偏置的符号数量。但图片交付后，原 token 序列并不存在于文件里；必须重新 tokenize。关键问题是**reverse cycle-consistency（RCC）**：

$$\widehat q=E_{\rm tok}(D_{\rm tok}(q))\quad\text{不一定等于}\quad q.$$

WMAR 将语言模型水印思路适配到图像 token，同时通过 tokenizer／detokenizer 微调改善 RCC，并加入同步模块抵抗空间变化。检测使用重建符号及统计检验，无需扩散反演；但完整方法不能概括为 training-free，因为重建符号的稳定性来自专门训练。[WMAR · NeurIPS 2025](#paper-wmar)

**为什么这篇重要。** 它清楚展示：即便写入时完全控制离散符号，输出到 RGB 再回到符号的链路仍会丢信息。提高载体的可恢复性与设计编码同样重要。对视频，VAE 时间压缩及重分组相当于进一步扩大了这种不一致。

BitMark 面向 bitwise AR 图像模型，直接在 bit 级别调制采样，并研究水印在用生成图片训练新模型后的 radioactivity。读其结果要分开：单张输出的检测鲁棒性、跨模型训练后的统计痕迹、任意多 bit message 恢复，是不同的主张。[BitMark · NeurIPS 2025](#paper-bitmark)

**后续 SyncSeal** 把几何同步作为可组合模块学习：另一个水印信号帮助估计裁剪、旋转等变换，再交给原 reader。它说明“同步”可以成为独立设计目标；代价是新增训练与写入组件，不能把它视为对任何 training-free 系统都免费的预处理。[SyncSeal](#paper-syncseal)

### 4.7 后处理方法仍然是强对照 {#read-post}

HiDDeN 奠定了“encoder → distortion layer → decoder”的端到端学习框架；StegaStamp 将合成畸变训练推进到拍摄、打印与透视等物理过程。它们的重要性在于把传播信道放进训练，不局限于直接加高斯噪声。[HiDDeN](#paper-hidden) [StegaStamp](#paper-stegastamp)

TrustMark 关注任意分辨率、感知质量和鲁棒性的平衡；WAM 将整图单消息读出改成局部检测与逐像素消息预测，进而聚类分离不同来源区域。**多来源内容并非后处理路线原则上无法处理**；关键在于 reader 是否假设全图／全片只有一条消息。[TrustMark](#paper-trustmark) [WAM](#paper-wam)

VINE 借助生成先验构建更稳健的写入器，并以 W-Bench 系统测试 regeneration、global/local editing 和 image-to-video 等操作。其“生成式”主要指水印器使用生成先验；接口仍可对已有图像写入。因此，讨论生成内水印的优势时，比较对象应包括这类强后处理方法，而不是只拿简单 RGB 高频扰动作对照。[VINE / W-Bench](#paper-vine)

### 4.8 三条补充路线：检索、隐藏与反演修复 {#read-alternatives}

**WIND：先定位分组，再匹配噪声。** Hidden in the Noise 将大量候选初始噪声分组，用嵌入的组标识缩小搜索空间，再在组内匹配反演得到的噪声。只把原始噪声作为指纹时，可以不改动采样分布；加入组标识的完整方案还要单独考虑写入扰动。它解决的是“已登记候选很多时，如何高效识别来源”，不等于从任意未知载体直接恢复自由消息。理解它时，应同时计算候选库的存储、检索成本与反演成本。[WIND · ICLR 2025](#paper-wind)

**ROBIN：先允许强水印，再主动隐藏。** 它在中间 diffusion state 写入较强的水印，用对抗优化联合调整 watermark 与 hiding prompt 的引导，使最终图像尽量不出现可见痕迹；验证时逆转生成过程。这里的关键不是把扰动幅度一味压小，而是让后续生成过程承担隐藏任务。论文包含针对 watermark 的优化过程，因此应明确哪些优化可离线复用、哪些成本发生在生成时，不能将“生成模型参数不变”解释成完全没有优化开销。[ROBIN · NeurIPS 2024](#paper-robin)

**GaussMarker：写入双域，读取时修复反演噪声。** 它同时利用初始噪声的空间域与频率域信息，并引入学习型 Gaussian Noise Restorer，改善攻击后反演噪声与原始载体的差距。两路证据提供互补信息，但恢复网络改变了训练要求：生成主干无需微调，并不意味着整条链路 training-free。这篇直接提醒我们，编码容量不是唯一瓶颈；当接收端得到的表示偏离写入域时，读出模型本身也需要处理这种失配。[GaussMarker · ICML 2025](#paper-gaussmarker)

## 5. 视频生成：时间维度改变了什么 {#video}

### 5.1 视频多出来的不是简单的 T 倍载体

视频水印至少面对四层时间结构：RGB 帧、VAE 的 latent 帧、生成器的 chunk，以及编码器的 GOP／参考帧关系。四者边界通常不一致。一个 3D causal VAE 可能将多张 RGB 帧压成一张 latent；删除一张 RGB 帧可能改变后续分组，而不只是删掉一个完整码字。

$$\widehat z_j=E_{\rm video}(y_{a_j:a_j+d-1}),\qquad
\text{错误的 }a_j\text{ 会改变整个 latent 观测。}$$

这里 $d$ 是教学用的时间组长，实际 VAE 还可能有特殊首帧和跨组感受野。对齐失效时，原来“每位独立翻转”的信道模型不再合适：坐标置换、擦除、插入和上下文改变需要分别建模。

### 5.2 Video Seal：高效的输出端视频水印 {#read-videoseal}

**前置工作 DVMark。** DVMark 已将视频写入与读取做成端到端学习系统，在多种时空尺度分配水印，并以可微失真层及压缩代理训练鲁棒性。它说明视频水印的时间建模并非从生成模型开始：生成内方法需要与这些专门为视频信道设计的后处理系统比较。[DVMark](#paper-dvmark)

**方法定位。** Video Seal 接收现成视频，在像素域写入 message，属于后处理；没有把 message 注入视频生成器的初始噪声或历史 KV。[原文与官方实现](#paper-videoseal)

它联合训练水印 embedder 与 extractor，并使用图像／视频训练、传播失真和时间上的水印传播来兼顾效率与鲁棒性。视频不必每帧都运行完整写入网络：在选定帧计算的 watermark signal 可传播至邻近帧；分辨率适配也服务于高分辨率部署。提取从收到的帧估计消息并聚合，不需要原生成模型。

**为什么能工作。** extractor 不是在 RGB 上猜测随机方向，而是与 embedder 共同训练；训练信道覆盖部分压缩和内容变化，时间聚合增加证据。但相邻帧误差相关，不能把一个视频的几百帧当成几百个独立测试样本。

**多镜头真正的问题。** 若不同片段都带同一 message，未知剪辑边界未必妨碍局部读取和聚合；若片段带不同 message 或混入大量无水印内容，全片平均可能抵消信号。此时需要局部窗口、置信度拒绝与多消息聚类。不能仅凭“拼接”就断言所有后处理方法失败，也不能把已知边界的逐段解码当成未知边界验证。

**Pixel Seal 与 COVER 的补充。** Pixel Seal 探索 adversarial-only 训练与感知质量平衡；COVER 利用冻结视频 VAE，在 latent 写入并从重新编码 latent 读出，围绕真实 codec 及其可微代理优化。COVER 的图像／视频重建与水印代价应分开计量，不能因为用了 VAE 就归为初始噪声型生成水印。[Pixel Seal](#paper-pixelseal) [COVER](#paper-cover)

### 5.3 VideoShield：从重复码到视频噪声模板 {#read-videoshield}

VideoShield 沿 Gaussian Shading 的思路，将 payload 按空间、时间等维度重复，与密钥流 XOR，再控制初始视频噪声的正负号。生成网络无需训练；收到视频后经 VAE 与扩散反演，取符号、去随机化、投票。[ICLR 2025 原文](#paper-videoshield)

**其成功条件很具体。** 反演符号即便并不完美，只要每个 bit 的有效副本有足够一致的偏向，投票仍可能恢复 message。原论文主实验在 ModelScope 与 SVD 上报告 512-bit 设置的 bit accuracy 分别为 1.000 与 0.999；两者每 bit 重复率不同，不能把相同 payload 数字当成相同信道冗余。

**不要混淆两个流程。** 常规 message 解码依赖已配置的张量布局；论文还利用模板比较做篡改定位。原实现的 frame／channel／spatial repeat shape 与反演噪声必须匹配。删帧后若直接改变 shape，解密、重排或投票会失配；先恢复长度只是工程补齐，不证明恢复了原始对应关系。定位某处受损与在未知长度下盲恢复任意 message，是不同任务。

**密钥与存储。** 原方案的验证涉及与视频对应的随机化材料／模板管理，应实际检查实现保存的是 key、nonce、message 还是展开模板。逐视频登记为 $N$ 条，存储通常随 $N$ 增长；若每条保存全噪声模板还与视频尺寸成正比。密码学上可以设计由主 key 派生的方案，但那是系统重设计，不能直接算作原方法已实现的可扩展性。

**开销。** 需要把初始噪声采样、视频生成、反演和投票分别计时。官方逐元素截断采样实现与数学上等价的向量化半高斯实现可能速度差别很大；training-free 并不说明 Python 实现快。长视频主要成本还可能在反演。本文不把本项目适配后的测速冒充原论文数字。

### 5.4 VideoMark：帧内 PRC 与帧间序列匹配 {#read-videomark}

VideoMark 的一条 latent 时间单元对应一份 PRC 码字；码字符号乘半高斯幅值后构成初始噪声。不同生成调用可通过随机 filler 等得到不同码字，避免把每个 message 固定成唯一噪声符号模式。[论文 v3 与资源](#paper-videomark)

**帧内恢复。** 视频反演后，官方实现将噪声值转换成符号软置信度，再进行 PRC 解码。接近零的数值应低置信，不能与远离零的数值同等投票。这里是编码设计与 reader 信道模型的配合，而不是随机码自身让视频可逆。

**帧间同步。** 论文维护一个注册消息序列，每段视频随机取其中一段；TMM 使用解出的帧消息与注册序列做时间匹配。应拆开解释：PRC 可从受损码字恢复未知 payload；TMM 的定位使用注册序列。它不等于“完全不知道原 message 的任意长度视频盲恢复”，更不等于从被完全删去的帧中恢复该帧独有的未知信息。

**论文与公开实现的差别。** 已检查的公开实现快照逐帧寻找最近消息索引再排序；论文 v3 描述的是整段序列编辑距离与显著性检验。复现要明确跑的是哪一个，不能把论文模块名直接贴在不同代码路径上。此前检查所用快照与方法入口在文献资源中附出；本轮没有重跑其性能实验。

**关键实验。** v3 的容量表使用 512 bit/frame；空间攻击设置改用 32 bit/frame。论文还报告从 16 帧增至 32 帧时，T2V bit accuracy 由 1.000 降至 0.925、I2V 由 0.997 降至 0.816。这直接提示反演误差仍会随长序列放大；“使用了 PRC”不足以推出长视频已解决。本轮未确认正式录用，不将公开 under-review 稿写成已发表。

### 5.5 SIGMark：先恢复 VAE 分组，再反演 {#read-sigmark}

**为什么要重新设计。** 现代视频模型的 causal 3D VAE 会在时间上压缩。受到 clipping、drop、swap 后，RGB 帧可能被错误地分到同一编码组，导致反演的输入 latent 已偏离原载体。SIGMark 同时处理密钥规模与这个分组问题。[ICLR 2026 原文](#paper-sigmark)

**GF-PRC 写入。** 对 latent 帧位置 $i$ 分配全局 PRC key $K_i$，编码消息 $m_i$ 并控制该 latent 噪声的符号。所有视频复用同一套位置 key，PRC 编码内部随机化维持同消息多次生成的多样性。因此存储不再必须随生成请求数增长；但 key 集合仍与支持的位置容量及码长有关，不能说无限长视频只用一个常数大小对象。

**SGO 读出。** 先用光流等时间一致性指标找相对连续片段；在片段内滑动候选分组，反演短窗口，针对全局位置 keys 检测；相邻组被识别为连续位置时，用来确定组起点与顺序，再重组成可编码的序列，最后完整反演、PRC 解码。空缺位置可填充，但填充不是凭空找回丢失的未知 payload。

**为什么这个设计有意义。** 它将“反演前的 RGB 分组正确性”显式纳入算法。单纯换一个更强的 ECC，无法纠正把不同时间来源帧混成一份 latent 的系统误差。这里的 blind 主要是无需逐视频 message-key 模板，接收端仍需要模型、全局 key 集、算法配置和同步搜索。

**实验与适配边界。** 论文在 HunyuanVideo、Wan 系列评估，包含时间与空间扰动，并给出开销附录。这是现代视频底座上的证据；causal VAE 不等于 causal diffusion，更不等于长时间实时流式生成。迁移到历史 KV 维护的 chunk-wise 生成器，需要另行验证反演、缓存条件与随机起点片段读取。同步搜索涉及额外反演，报告“低开销”时应查具体片长与搜索次数。

### 5.6 LVMark 与 SPDMark：训练写入映射，省去扩散反演 {#read-spd}

LVMark 使用 message 条件的 VAE decoder 权重调制，优先选择对视觉质量较不敏感的层；水印 decoder 结合视频时间信息与频域表示，训练中加入失真层和可微 H.264 代理。其核心不是“低重要性层天然安全”，而是借助重要性选择缩小写入空间，再联合学习鲁棒通道。[LVMark · TIFS 2026](#paper-lvmark)

**SPDMark 的参数字典。** 对各层准备一组可学习低秩 basis shifts，message／key 的不同片段选择不同 basis：

$$\Delta W_\ell(m)=\sum_p b_{\ell p}(m)A_{\ell p}B_{\ell p},\qquad W_\ell^m=W_\ell+\Delta W_\ell(m).$$

实际实现保持 encoder 和 denoiser 不动，将位移放在生成模型的 latent decoder。训练联合优化消息恢复、感知保真和时间一致性；固定字典可支持不同消息选择，不需为每个 key 重训。[SPDMark · CVPR 2026](#paper-spdmark)

**帧级定位。** 从视频 base key 派生不同帧的消息，再逐帧提取，用最大权二分匹配恢复对应关系。这里有一个重要接口条件：定位验证需要 base key 和原始帧数来重建参考序列。RGB reader 读出帧消息，与“无原始长度的完整来源验证”仍是两个层次。

**与噪声型方法的本质交换。** 训练承担了“怎样把 message 映射成能留在像素中的信号”；使用时不用走生成主干反演。代价是训练数据、攻击代理与目标底座的依赖。要比较 inference 开销，应把参数选择／调制、VAE、RGB reader 都算进去；不能把一次离线训练成本与一次反演时间直接比较。

**SKeDA 补充另一种时间思路。** 它把帧级随机化从严格序列对应转向共享基础序列的置换，并结合差分 attention 改善时间失真下提取。集合聚合有利于避免部分顺序敏感性，但不是对任意删帧、跨视频拼接和无限时长的普遍保证。现阶段按预印本阅读。[SKeDA](#paper-skeda)

## 6. 近期变化：读出、信道和语义绑定 {#recent}

### 6.1 OSI：恢复 message 所需的符号，不必精确恢复噪声 {#read-osi}

OSI 针对 Gaussian Shading 类噪声水印，将慢速数值反演改写为一次符号分类：由收到图像的表示预测原噪声的 sign mask，再交回原有去随机化／投票流程。网络从 diffusion backbone 初始化，在合成的 noise–image 配对上微调。[2026-02 原文](#paper-osi)

**关键区别。** 优化 $\|\widehat z_T-z_T\|^2$ 与优化每个坐标的符号是否正确不是同一个目标。前者可能花费大量计算恢复对 bit 判决没有帮助的幅值；后者直接优化 watermark 使用的统计量。思想上可以写成：

$$\mathcal L_{\rm sign}=\sum_i\mathrm{BCE}(f_\psi(E(x))_i,\mathbf1[z_{T,i}>0]).$$

这是目标的教学概括，具体网络条件与训练按原文。它不是 training-free extractor，也不是一个任意视频底座可直接使用的轻量 MLP。

**论文证据。** SD2.1 表 1 在 A100 上列出原反演 1.52 秒、OSI 0.06 秒，并分别给出不同重复配置下的 bit accuracy 与检测率。该时间是对应论文配置下的提取比较，不是全流程生成速度；训练成本还需摊销。最值得借鉴的结论是：先定义水印需要读出的信息，再决定是否值得追求完整噪声逆映射。

### 6.2 CLaW：冻结主干，用预训练 codec 控制后段注入 {#read-claw}

CLaW 在 2026-10-29 的 arXiv 稿注明 NeurIPS 2026 接收。它先训练 message-to-latent residual encoder 与 RGB message decoder；随后冻结 codec 与 diffusion backbone，在采样后段注入残差，用预览图像的解码置信度调节强度。[原文](#paper-claw)

$$z^{i+1}=S_\theta(z^i+\alpha w_i g_i\delta(m),t_i,c).$$

$w_i$ 控制注入时间窗，$g_i$ 根据 reader 对目标消息的置信度进行反馈。生成端知道待写入 message 是正常条件；验证端则直接从收到图像读取，不应获得正确 message 作为解码输入。

**它改变了什么。** 相比初始噪声编码，信号在更接近成片的阶段写入，减少后续去噪对信号的消解；相比逐图反向优化，使用冻结 codec 和前向反馈。但反馈预览需要 VAE decode 与 reader 调用，不能因为主干冻结就忽略成本。原文还存在 terminal anchor 配置，分析收益时应区分后段轨迹注入与最后 latent 加残差的贡献。

**证据与边界。** 原文在 SD3.5-medium、FLUX.1-dev 上测试准确率、视觉质量、攻击和用户归属。它是“学习通道、冻结主干、在线控制”的混合路线，不支持“纯 training-free 的任意内部状态都能写入”这一推论。对流式视频，预览开销、提交边界和对未来 chunk 的作用都需独立设计。

### 6.3 新工作分别补了哪一块

|工作|状态与时间|值得关注的机制|阅读时的关键问题|
|---|---|---|---|
|[Gaussian Shading++](#paper-gs_plus)|2025 预印本，本轮未确认录用|双通道传递随机化 seed，改善固定 key 部署|seed 自身的解码失败如何影响 payload？|
|[SemBind](#paper-sem_bind)|2026-01 预印本|语义 mask 将水印与内容相关联，针对黑盒移植／伪造|语义模型是否也能被攻击；编辑后合法验证如何定义？|
|[OSI](#paper-osi)|2026-02 预印本|学习符号级单步提取|训练／基座迁移代价；不要标成全流程 training-free|
|[mAVE](#paper-mave)|2026-03 预印本|面向 joint audio–visual generation 的水印|分离音轨、替换音轨、错位后验证对象是什么？|
|[AngelFingerprint](#paper-angel)|2026-09 预印本|把编辑 prompt 的语义 embedding 作为可恢复信息|检索准确率不同于任意 bit 精确恢复；白盒隐蔽需具体攻击支持|
|[COVER](#paper-cover)|2026-09 预印本|视频 VAE latent 通道与真实 codec 鲁棒性|VAE 重建损失、水印损失与 codec 攻击需拆开|
|[WaveMark](#paper-wave_mark)|2026-10 预印本|在初始噪声的小波多尺度／方向载体中分配 keyed replicas 与判决 margin|增加 margin 对分布和多样性的影响；依然需要反演|
|[CLaW](#paper-claw)|2026-10；作者标注 NeurIPS 2026 接收|预训练 codec、后段注入、前向反馈|codec 训练及在线 preview 的实际开销|
|[SAMP](#paper-samp)|近期预印本|全局 margin 调节与脆弱维度优先分配|同一失真预算下，是否优于均匀加大强度？|

这些工作显示，前沿已经不只是在“噪声里换一种图案”：越来越多研究直接处理读取成本、坐标同步、内容绑定和传播信道。预印本的结果仍按其本身实验范围理解；本综述不是对其中方法的新复现。

## 7. 生成内与后处理：优势应如何比较 {#comparison}

### 7.1 优势来自具体结构，不来自名称

|维度|生成内水印可能占优之处|后处理可能占优之处|需要实际验证|
|---|---|---|---|
|生成端延迟|噪声构造可能只增加采样；训练好的权重可合入模型|轻量 embedder、关键帧传播可独立批处理|完整 pipeline 的新增延迟，含 CPU 与数据拷贝|
|提取延迟|训练型生成内方法可从 RGB 一次读出|通常无需原生成器和扩散反演|统一硬件、分辨率、片长的秒数与显存|
|保真与多样性|某些噪声编码有分布论证；参数方法联合训练|对给定内容可直接控制感知残差|样本保真与总体生成分布分开评测|
|与生成系统绑定|可降低服务端漏加水印的可能；部分写入深入主干|不绑定特定底座，统一处理不同来源|开放权重下的模块替换、微调与移除|
|未知片段提取|可设计帧／组级身份和同步结构|逐帧／局部 reader 天然支持局部输入|最短可读片长、未知起点、不同消息混剪|
|强生成编辑|信号可能进入较稳定的生成表示|生成先验型后处理也可专门训练抗编辑|编辑成功率与水印恢复率同时报告|
|规模化密钥管理|PRC／可变参数映射可复用系统对象|通用 reader 可解不同 payload|每用户／每视频对象大小和搜索成本|

因此，**生成内不天然更鲁棒，后处理不天然更慢**。初始噪声方法常把主要计算从写入端转到反演端；训练型方法把部分成本转到离线。公平比较至少要明确生成器控制权、攻击者权限、payload、质量预算和接收端信息。

### 7.2 对流式与多镜头，目前能得出什么

|研究对象|现有直接相关证据|仍需单独检验|
|---|---|---|
|时间删插与排序|VideoMark 的注册序列匹配、SIGMark 的分组恢复、SPDMark 的帧级匹配|原始边界未知；无水印插入；多来源消息；最坏连续擦除|
|长视频|部分论文改变帧数或采用片段处理|分钟级持续生成、固定显存、滚动缓存、随时间的误差累积|
|流式服务|后处理可逐块接入；噪声／decoder 写入可按生成接口适配|首块延迟、每块增量成本、只读短窗口、不访问未来|
|历史 KV 写入|本轮核心文献未提供同等成熟的通用方案|条件分布、可观测统计量、cache 滚动失效、未知起点同步|
|音视频联合|mAVE 等开始直接研究 joint AV generation|模态拆分／替换后的归属；AV 不同步与跨模态互证|

这里应表述为**尚缺少经过充分验证的特定协议**，而不是“没有任何相关工作所以是蓝海”。frame-wise 嵌入、causal VAE、chunk-wise 文件处理，分别不等于 streaming-native 生成、缓存水印或在线 blind 提取。

对历史 KV 的研究启示是一个可检验的问题：是否能找到从已提交历史状态到未来输出、再到接收端可恢复统计量的稳定通道？复制 Gaussian Shading 的高斯符号编码并不能保证这一点，因为 KV 是内容、层和上下文条件化的状态，而不是已知 iid 高斯先验。这是从各路线比较得到的研究推断，不是已有论文的实验结论。

## 8. 实验怎么看：别让一个平均数掩盖问题 {#evaluation}

### 8.1 一张表至少同时报告这些量

$$\mathrm{BER}=\frac{1}{NB}\sum_{n=1}^{N}\sum_{j=1}^{B}\mathbf1[\widehat m_{nj}\ne m_{nj}],\qquad
\mathrm{EMR}=\frac{1}{N}\sum_{n=1}^{N}\mathbf1[\widehat m_n=m_n].$$

即使每 bit 正确率为 99%，在独立错误的教学假设下，256-bit 全对率也只有 $0.99^{256}\approx7.6\%$。真实错误可能相关，这个算式只说明平均 bit accuracy 不能替代完整恢复率。无水印样本还应允许 reader 拒绝，而不是强行输出一个 ID 后算“最近用户”。

|评测对象|应该保存什么|
|---|---|
|恢复|payload、原始符号错误、纠错后 BER、完整恢复、失败／拒绝；损坏条件分开|
|检测／归属|TPR@固定 FPR、负样本数、注册库大小、未知用户拒绝、错误归属|
|质量|噪声路线的生成质量／多样性；残差路线的 PSNR／LPIPS；视频运动与闪烁|
|时间|写入额外时间／端到端生成时间；提取总时间与最短窗口；同步搜索次数|
|内存／存储|峰值 GPU 显存、随片长变化；全局 key、每用户记录、每视频模板各多大|
|实验单位|独立 prompt、seed、视频数；重叠窗口作为同一视频内观测，不冒充独立样本|

对 $U$ 个候选用户、$W$ 个窗口、$P$ 个相位都挑最优分数，会扩大误报机会。粗略 union bound 为 $P_{\rm any}\le UWP\alpha$，其中 $\alpha$ 是每个检验的有效误报上界；相关性不影响这个上界的成立，但会影响实际松紧。最好在**完整搜索流程**上校准阈值，而不是只报告单窗口理论 FPR。

### 8.2 攻击分层，尤其要测试编辑

- **传输与值域失真：** JPEG／H.264／H.265／AV1、码率梯度、色彩转换、缩放、模糊、降噪。视频需要真实 codec，不只用训练代理。
- **几何与时间同步：** 未知裁剪、旋转、非均匀缩放；删帧、插帧、变速、重采样、时间裁剪、顺序变化。区分已知映射诊断和真正 blind 同步。
- **生成式编辑：** regeneration、局部 inpainting、指令编辑、风格转换、视频编辑。必须确认编辑确实成功，再谈水印在有效编辑下是否保留。
- **多来源混合：** 不同 message 的视频拼接、无水印间隔、局部贴入、画中画；分别报告定位与消息分离，避免只做全片平均。
- **针对性攻击：** 知道算法但不知道 key；拿到一个合法水印样本；有 detector 查询；有权重；多用户串谋。不要把这些攻击访问权限混成一列。

WAVES 说明需要系统压力测试与质量约束；W-Bench 把高级编辑纳入评测；黑盒伪造研究进一步说明“难移除”不等于“难移植”。2026 年 latent frequency masking 工作也提醒：载体频段和检测依赖可以成为针对性攻击入口。[WAVES](#paper-waves) [VINE / W-Bench](#paper-vine) [Black-box forgery](#paper-blackbox) [LFM](#paper-lfm_attack)

### 8.3 责任追溯比 message 恢复多一层要求

从一个视频正确读出 Alice 的 bit 串，并不自动说明这个视频由 Alice 生成。如果攻击者能把合法水印移植到另一份内容，就可能制造错误归属。CVPR 2025 的黑盒伪造工作使用一个水印参考图与代理模型，研究 imprinting 和 reprompting；SemBind 则尝试将水印与内容语义绑定。应同时测试 removal 与 forgery，并明确哪些编辑后仍应保留身份、哪些内容替换应被拒绝。[伪造攻击](#paper-blackbox) [SemBind](#paper-sem_bind)

### 8.4 鲁棒性速查：哪些条件下有效，哪些条件下失效 {#robustness}

以下均为**原论文报告的结果**，不是本项目的复现实验。速查表选取主要方法，点击方法名可查看协议、攻击、画质、开销和原文表号；[文献卡片](#resources)覆盖全部40篇，包括近期方法、benchmark与攻击论文。数字保留各文的评测口径，不构成统一排行榜。

**先认指标：** BA 是 bit accuracy；完整消息恢复要求所有 payload bit 同时正确；TPR 必须连同 FPR 读；AUC 衡量整个阈值范围；多 key identification 和已登记序列匹配又是其他任务。未报告完整恢复率的论文，不能用 BA 代替，也不能假设 bit 独立后直接推算。低至10⁻⁶或10⁻¹³的 FPR 若来自理论阈值，应与有限负样本上的实测误报分开。

#### 图像：检测、消息恢复与编辑鲁棒性

|方法与协议|原论文代表结果|需要同时看到的薄弱项|
|---|---|---|
|[Stable Signature](#paper-stable_signature) · 48-bit|BA：clean 99%；JPEG Q50 88%；crop0.1 95%；组合92%|固定签名与自由消息不同；白盒定向移除另有风险|
|[Tree-Ring](#paper-tree_ring) · 零bit检测|SD攻击平均AUC .975，TPR@1%FPR .694|高AUC不等于低误报阈值下高检测率；不提供任意payload解码|
|[RingID](#paper-ringid) · 2,048候选key|识别率clean100%、旋转86%、JPEG100%|crop&scale仅8%；32个key时同项53%，库规模不能省略|
|[Gaussian Shading](#paper-gaussian_shading) · 256-bit|SD2.1攻击平均BA97.24%、TPR@10⁻⁶FPR 99.6%|256-bit完整恢复未由这两个数证明；伪造安全另测|
|[PRC](#paper-prc) · 主实验512-bit|clean TPR=1；JPEG Q20后TPR=.94，FPR=1%|检测不等于512-bit全部恢复；2,500-bit容量来自另一设置|
|[AquaLoRA](#paper-aqualora) · 48-bit|SD攻击平均BA91.86%；JPEG94.92%、denoising-v2 86.83%|clean BA95.79%；不能将检测高召回理解为消息全对|
|[WAM](#paper-wam) · 32-bit，局部消息|几何攻击TPR99.3%、BA91.8%；拼贴BA95.3%|DiffPure在攻击图PSNR24.9 dB时使BA降至49.1%|
|[VINE-R](#paper-vine) · 100-bit|TPR@.1%FPR：InstructPix2Pix97.46%、Global Ultra86.86%|SVD image-to-video仅36.33%；图像编辑鲁棒性不能直接外推到视频|
|[ROBIN](#paper-robin) · AUC|单项攻击平均.983|叠加3／4／6类攻击后.759／.579／.556|
|[OSI](#paper-osi) · GS的学习型reader|空间重复因子4：攻击BA94.91%、TPR99.86%|重复因子1：BA73.64%而TPR99.91%；检测与消息恢复会分离|

这组结果提示两件事：**同步和内容重绘是不同的失败来源**。RingID 的候选数依赖、WAM 的再生成退化、VINE 的图像转视频退化，需要不同的解决办法；统一称作“抗攻击”会掩盖方法究竟解决了什么。[WIND](#paper-wind)、[SyncSeal](#paper-syncseal)、[WMAR](#paper-wmar)、[BitMark](#paper-bitmark)、[GaussMarker](#paper-gaussmarker)及其余图像方法的具体结果见各自卡片。

#### 视频：码率、时间编辑与接收端信息

|方法与协议|原论文代表结果|需要同时看到的薄弱项|
|---|---|---|
|[DVMark](#paper-dvmark) · 96-bit|16标记帧插入720背景帧：带定位BA90.02%，不带定位52.14%|定位是完整系统的一部分；90% BA不是96-bit整条恢复|
|[Video Seal](#paper-videoseal) · 原论文96-bit|SA-V BA：clean .99、几何.85、压缩.85、组合.73|不能混用后续256-bit checkpoint；这里的组合是类别均值|
|[Pixel Seal](#paper-pixelseal) · 256-bit|SA-V：clean1、几何.98、压缩.86、组合.68|附录H264 CRF23／40／50的BA为1／.77／.52；强度影响很大|
|[VideoShield](#paper-videoshield) · 512-bit|ModelScope／SVD攻击平均BA .984／.959|SVD Gaussian noise .768；Random Drop不等于未知变帧数盲恢复|
|[VideoMark](#paper-videomark) · 空间攻击32-bit/帧|I2V空间平均BA .911；drop时间匹配准确率.996|匹配需登记序列；长度16→32帧，I2V BA .997→.816|
|[LVMark](#paper-lvmark) · 主表32-bit|OpenSora H264 CRF24 BA99.84%、combined99.83%|近100%限主表协议；更强CRF30消融约97–98%，配置不能混合|
|[SPDMark](#paper-spdmark) · SVD-XT 28×25-bit|攻击平均BA .935；screen recording .837；全帧再生成(step60) .802|帧匹配仍需登记信息；无需反演不等于无需同步|
|[SIGMark](#paper-sigmark) · 时间512×16-bit|I2V时间攻击BA：clean .91、drop .81、insert .87、clip .85|空间攻击用512-bit，不能与时间列当作同一容量；仍有反演损失|
|[SKeDA](#paper-skeda) · 1,000测试视频|平均BA .9853；drop .9990、crop .9585、H264 CRF30 .9687|当前摘录未核实主表payload，暂不据此做等容量比较|
|[COVER](#paper-cover) · 8-bit、16帧|12 codec设置平均BA93.72%；H265 CRF50为73.72%|verifier接受率71.13%是另一指标，不能与统一FPR的TPR混用|
|[mAVE](#paper-mave) · 512-bit与索引|LTX-2 clean视频／音频BA .936／.915；音频MP3 .85、noise .77|AV swap认证99.9%不是消息恢复99.9%；帧率变化仍是限制|

Video Seal 与 Pixel Seal 的行来自不同论文、模型版本和攻击集合，即使都写 SA-V，也不据此直接宣称谁更强。VideoShield 的失真恢复、VideoMark 的序列匹配和 SIGMark 的盲分组分别回答不同问题；对未知起点、未知长度的视频，需要另核实 reader 所用的侧信息。

#### 安全性：水印留得住，也可能被移植

[黑盒伪造研究](#paper-blackbox)在SDXL、20步攻击设置下报告GS伪造检测／归属成功率均为.99；这是攻击成功，应越低越好。[SemBind](#paper-sem_bind)在其SDP、SD2.1代理、150步协议下将GS伪造接受率从1降至.07，但GS++仍为.49。二者协议不同，不将数值拼成一次受控对比。[LDPC-PRC密码分析](#paper-ldpc_security)的成功率则依赖码结构、参数与攻击访问条件，不能写成“所有密码学水印均失效”。

**证据覆盖方式：** 每张卡片包含评测协议、攻击设置、代表结果、薄弱项、画质、开销、原文定位。测试规模、攻击强度或计时未在本轮核实时明确留空说明；这与“原论文没有报告”不同。没有统一硬件／payload／画质预算的跨论文数字，仅用于理解失效机制。[下载结构化结果](generative_watermark_robustness.json)。

## 9. 建议怎样读、怎样选基线 {#reading}

如果目的是理解 **training-free 为什么有效**，先精读 Tree-Ring、Gaussian Shading、PRC，再看 VideoShield 与 VideoMark。逐篇画出接收端输入，弄清它是否真的回到了写入域，编码能容忍的是符号错误还是坐标错位。

如果目的是 **高效的多 bit 恢复**，把 Stable Signature、AquaLoRA、SPDMark、OSI 放在一起看：分别代表固定签名 decoder、主干条件适配、decoder 字典与任务化读出。它们用不同方式将在线困难转移到离线训练，不能只用“是否微调生成器”一项判断成本。

如果目的是 **流式视频与未知片段**，优先 Video Seal、SIGMark、VideoMark，再补 WMAR／SyncSeal 对往返一致性与同步的处理。读完后首先写出最短输入长度、未知起点、消息是否重复、key 的索引方式和允许访问的历史，而不是先决定在哪一层加扰动。

一个有解释力的对照组可以是：一项强后处理方法、一项噪声编码方法、一项训练型生成内方法。统一 payload、片长、视觉质量预算与接收端信息；新方法若只在熟悉 prompt 上提升，应保留独立验证场景，避免靠反复改相位评分把开发结果做高。

## 10. 文献与官方资源 {#resources}

展开任一论文可查看**鲁棒性、画质、开销与原文表号**，以及发表依据、作者单位、项目／代码与 HF 资源。空项统一表示“本轮未找到”，不等于作者明确尚未公开；基础生成模型权重与专属水印模型分别标识。Oral／Spotlight 等展示类型未取得官方证据时不补写。资源以作者论文、官方仓库和会议页面为主，论文数不是对全部文献的穷尽声明。

<!-- PAPER_CATALOG -->

<a id="paper-hidden"></a>

## 1. HiDDeN: Hiding Data With Deep Networks
作者：Zhu, Jiren、Kaplan, Russell、Johnson, Justin、Fei-Fei, Li

单位：Stanford University

类别：图像 · 后处理基础

发表：ECCV 2018；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/1807.09937) · [发表依据](https://openaccess.thecvf.com/content_ECCV_2018/html/Jiren_Zhu_HiDDeN_Hiding_Data_ECCV_2018_paper.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 30-bit；128×128；COCO 训练 10,000、独立测试 1,000 图；指标为 bit accuracy（BA）。

- **攻击与强度：** Crop、Cropout、Dropout、Gaussian blur、JPEG；分别训练专用与 Combined 模型，另比较未用失真训练的模型。

- **原论文代表结果：** 实际 JPEG Q=50：不做噪声训练时 BA≈50%，用可微 JPEG 代理训练后约85%（正文报告）。

- **薄弱项与适用边界：** 85% 是 bit 准确率，不是整条消息恢复率；训练攻击覆盖显著影响结果。Fig.9–10 的强度曲线未逐点数字化。

- **画质：** Fig.8 上方质量表按 Y/U/V 报 PSNR；Combined 为33.55/38.92/39.38 dB，不能当作单一 RGB PSNR。

- **计算与存储开销：** 联合训练 encoder/decoder；本轮未核实可与现代 GPU 直接比较的端到端秒数。

- **原文定位：** §4.2；Fig.9–10；图像质量表；Appendix B。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-stegastamp"></a>

## 2. StegaStamp: Invisible Hyperlinks in Physical Photographs
作者：Tancik, Matthew、Mildenhall, Ben、Ng, Ren

单位：UC Berkeley

类别：图像 · 后处理／物理信道

发表：CVPR 2020；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/1904.05343) · [发表依据](https://openaccess.thecvf.com/content_CVPR_2020/html/Tancik_StegaStamp_Invisible_Hyperlinks_in_Physical_Photographs_CVPR_2020_paper.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 100 编码 bit、纠错后56-bit hyperlink；105张图×6种打印/显示介质×3种相机，共1,890次实际拍摄。

- **攻击与强度：** 真实打印/屏幕重拍，透视、光照、阴影、距离变化；训练含空间与像素扰动。

- **原论文代表结果：** 真实采集平均 BA=98.7%；18种组合中约2/3的 median BA=100%、第5百分位至少95%。

- **薄弱项与适用边界：** 这些是纠错前 bit 统计，不能写成98.7%的56-bit整消息成功率；定位与透视矫正也是完整系统的一部分。

- **画质：** 100-bit版本在500张图上的PSNR=28.50 dB、SSIM=.905、LPIPS=.101。

- **计算与存储开销：** 论文演示实时读出；本轮未摘录特定硬件下编码与完整定位读出的统一延迟。

- **原文定位：** §5.1；Table 1–2。

### 官方资源

- 项目主页：[https://www.matthewtancik.com/stegastamp](https://www.matthewtancik.com/stegastamp)
- 官方代码：[https://github.com/tancik/StegaStamp](https://github.com/tancik/StegaStamp)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-trustmark"></a>

## 3. TrustMark: Robust Watermarking and Watermark Removal for Arbitrary Resolution Images
作者：Bui, Tu、Agarwal, Shruti、Collomosse, John

单位：University of Surrey；Adobe Research

类别：图像 · 后处理／任意分辨率

发表：ICCV 2025；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2311.18297) · [发表依据](https://openaccess.thecvf.com/content/ICCV2025/html/Bui_TrustMark_Robust_Watermarking_and_Watermark_Removal_for_Arbitrary_Resolution_Images_ICCV_2025_paper.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 此处数值来自已保存的 arXiv《Universal Watermarking》版本；100-bit，内部256×256；CLIC、DIV2K、MetFace。

- **攻击与强度：** 随机 flip/crop/resize 加随机颜色、模糊、噪声和JPEG；3种几何与15种值域变换的训练集合。

- **原论文代表结果：** TrustMark-B 的 noised BA 在三数据集均约97%；TrustMark-Q 为95%、95%、96%。

- **薄弱项与适用边界：** noised 是论文随机组合协议，不等于每项攻击均97%；本文数值不混称为ICCV最终版新结果。

- **画质：** B版PSNR：CLIC41.53、DIV2K40.20、MetFace43.87 dB；Q版质量更高、鲁棒性略低。

- **计算与存储开销：** 一次encoder/decoder，无扩散反演；本轮未核实这一论文版本的统一延迟。

- **原文定位：** 所存 arXiv 正文 §3–4、Table 1；正式版题名见资源卡。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/adobe/trustmark](https://github.com/adobe/trustmark)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到

arXiv 旧题名为 Universal Watermarking for Arbitrary Resolution Images；正式 ICCV 2025 题名增加 Robust Watermarking and Watermark Removal。

<a id="paper-stable_signature"></a>

## 4. The Stable Signature: Rooting Watermarks in Latent Diffusion Models
作者：Fernandez, Pierre、Couairon, Guillaume、Jégou, Hervé、Douze, Matthijs、Furon, Teddy

单位：Meta AI；Inria Rennes；Sorbonne University

类别：图像 · VAE decoder 微调

发表：ICCV 2023；作者 arXiv 与官方项目确认。未核实展示类型。

[论文](https://arxiv.org/abs/2303.15435) · [发表依据](https://pierrefdz.github.io/publications/stablesignature/)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 48-bit固定签名；10 keys×1,000 COCO生成图；表中指标BA。归属实验另有1,000真实模型、100,000候选签名。

- **攻击与强度：** JPEG Q50；Crop 0.1；Resize .7；亮度/对比度×2；组合crop50%+brightness1.5+JPEG80；另测再生成与模型级去水印。

- **原论文代表结果：** BA：无攻击99%、Crop0.1为95%、JPEG50为88%、Resize.7为91%、Combined92%。

- **薄弱项与适用边界：** 白盒已知extractor的定向攻击可以在较高画质下移除；归属率与BA须分开，不能将固定签名检测视为自由payload解码。

- **画质：** 配对PSNR约30 dB、SSIM约.9；论文报告生成FID变化较小。

- **计算与存储开销：** decoder离线微调，生成无需额外后处理网络；提取为神经网络，具体硬件秒数此处未统一核实。

- **原文定位：** §5–7；Table 2；Fig.7。

### 官方资源

- 项目主页：[https://pierrefdz.github.io/publications/stablesignature/](https://pierrefdz.github.io/publications/stablesignature/)
- 官方代码：[https://github.com/facebookresearch/stable_signature](https://github.com/facebookresearch/stable_signature)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://dl.fbaipublicfiles.com/ssl_watermarking/sd2_decoder.pth](https://dl.fbaipublicfiles.com/ssl_watermarking/sd2_decoder.pth)；[https://dl.fbaipublicfiles.com/ssl_watermarking/dec_48b_whit.torchscript.pt](https://dl.fbaipublicfiles.com/ssl_watermarking/dec_48b_whit.torchscript.pt)



<a id="paper-tree_ring"></a>

## 5. Tree-Ring Watermarks: Fingerprints for Diffusion Images that are Invisible and Robust
作者：Wen, Yuxin、Kirchenbauer, John、Geiping, Jonas、Goldstein, Tom

单位：University of Maryland

类别：图像 · 噪声频域／training-free

发表：NeurIPS 2023；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2305.20030) · [发表依据](https://papers.neurips.cc/paper_files/paper/2023/hash/b54d1757c190ba20dbc4f9e4a2f54149-Abstract-Conference.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** Tree-Ring Rings；零bit检测；Stable Diffusion与ImageNet diffusion；TPR@FPR=1%，另报AUC，5个随机seed重复。

- **攻击与强度：** 旋转75°、JPEG Q25、75%随机裁剪缩放（沿用论文命名）、8×8 blur、Gaussian σ=.1、brightness factor6。

- **原论文代表结果：** SD：clean AUC/TPR=1/1；攻击平均AUC=.975、TPR=.694。ImageNet攻击平均TPR=.603。

- **薄弱项与适用边界：** 高AUC不代表低FPR下高召回；该实验验证存在性，不证明任意bit恢复或大规模用户识别。

- **画质：** SD FID25.93，对应无水印25.29；CLIP .364 vs .363。

- **计算与存储开销：** 需要扩散反演；当前摘录没有与其他论文硬件/步数一致的提取延迟。

- **原文定位：** §4.3；Table 1–2；Appendix Table 3。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/YuxinWenRick/tree-ring-watermark](https://github.com/YuxinWenRick/tree-ring-watermark)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到

正式论文集题名为 Tree-Rings Watermarks: Invisible Fingerprints for Diffusion Images；此处保留 arXiv 题名。

<a id="paper-ringid"></a>

## 6. RingID: Rethinking Tree-Ring Watermarking for Enhanced Multi-Key Identification
作者：Ci, Hai、Yang, Pei、Song, Yiren、Shou, Mike Zheng

单位：National University of Singapore

类别：图像 · 噪声频域／多 key 识别

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2404.14055) · [发表依据](https://arxiv.org/abs/2404.14055)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SD-v2，多key识别；32/128/2,048候选；另用1,000有标记+1,000无标记评估AUC。

- **攻击与强度：** 旋转、JPEG、crop&scale、blur、noise、brightness；识别与验证分别评估。

- **原论文代表结果：** 2,048 keys：clean100%、rotation86%、JPEG100%、crop&scale8%、平均81.9%；32 keys的crop&scale为53%。

- **薄弱项与适用边界：** 候选库扩大时裁剪缩放明显失效；该表平均包含clean，不能与仅攻击均值混比。

- **画质：** 附录Table11：FID26.13、CLIP .365（该表协议）。

- **计算与存储开销：** 反演后匹配候选key；候选规模与几何搜索增加开销，未在本表统一计时。

- **原文定位：** §6；Table 2；Appendix Table 11。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/showlab/RingID](https://github.com/showlab/RingID)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-wind"></a>

## 7. Hidden in the Noise: Two-Stage Robust Watermarking for Images
作者：Arabi, Kasra、Feuer, Benjamin、Witter, R. Teal、Hegde, Chinmay、Cohen, Niv

单位：New York University

类别：图像 · 两阶段噪声检索

发表：ICLR 2025；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2412.04653) · [发表依据](https://proceedings.iclr.cc/paper_files/paper/2025/hash/999fcab97007ebef0cda9949550b4a9e-Abstract-Conference.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SD-v2；生成/反演各50步；100,000已登记噪声候选；fast/full与128/2,048组分别报告。

- **攻击与强度：** rotation75°、JPEG Q25、crop&scale、blur8×8、noise σ=.1、brightness[0,6]；另再生成与伪造。

- **原论文代表结果：** 2,048组：fast crop&scale6%、均值81.4%；full crop&scale93%、均值96.9%。两者clean均100%。

- **薄弱项与适用边界：** full失败回退到全库检索；鲁棒性提升包含更多搜索成本。均值包含clean；属于候选检索正确率。

- **画质：** Table3 FID24.33；不是与同seed clean逐像素相等的结论。

- **计算与存储开销：** 检索时间/内存随候选库与回退变化；Appendix G另有runtime，本文不把fast延迟配给full成功率。

- **原文定位：** Table 1–3；§4.1、§5.1；Appendix G/H。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/Kasraarabi/Hidden-in-the-Noise](https://github.com/Kasraarabi/Hidden-in-the-Noise)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-robin"></a>

## 8. ROBIN: Robust and Invisible Watermarks for Diffusion Models with Adversarial Optimization
作者：Huang, Huayang、Wu, Yu、Wang, Qian

单位：Wuhan University

类别：图像 · 中间状态／对抗优化

发表：NeurIPS 2024；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2411.03862) · [发表依据](https://proceedings.neurips.cc/paper_files/paper/2024/hash/073c8584ef86bee26fe9d639ec648e28-Abstract.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SD-v2；1,000 marked+1,000 clean；指标AUC；50张生成图优化水印/隐藏prompt共1,000轮；RTX3090。

- **攻击与强度：** blur、noise、JPEG、brightness、rotation、crop；同时叠加1–6类随机攻击。

- **原论文代表结果：** 单项攻击平均AUC=.983；noise .954、rotation .957；叠加3/4/6类时AUC=.759/.579/.556。

- **薄弱项与适用边界：** 单项鲁棒不代表组合鲁棒；AUC不是payload恢复率。优化开销不能从在线计时中消失。

- **画质：** SD PSNR24.03 dB、SSIM .768；FID26.86，对照无水印25.53。

- **计算与存储开销：** SD验证.531 s/图；另有离线优化，二者分开。

- **原文定位：** §4.1；Table 1、3、4；Appendix runtime。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/Hannah1102/ROBIN](https://github.com/Hannah1102/ROBIN)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-gaussmarker"></a>

## 9. GaussMarker: Robust Dual-Domain Watermark for Diffusion Models
作者：Li, Kecen、Huang, Zhicong、Hou, Xinwen、Hong, Cheng

单位：Institute of Automation, CAS；University of Chinese Academy of Sciences；Ant Group

类别：图像 · 双域噪声／学习型恢复

发表：ICML 2025；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2506.11444) · [发表依据](https://proceedings.mlr.press/v267/li25ae.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SD1.4/2.0/2.1；双域检测，TPR@1%FPR与BA同时报告；本轮未核实主表有效payload与独立测试数。

- **攻击与强度：** rotation、JPEG、crop&scale、random drop、blur、salt noise、Gaussian noise、brightness；另高级攻击。

- **原论文代表结果：** SD2.1主表平均TPR=.997、BA=.990；rotation .997/.998，crop&scale 1/1；Gaussian noise .989/.968。

- **薄弱项与适用边界：** 这是带学习型GNR与score融合的结果；大强度Gaussian noise仍退化，不能称全部training-free。平均列包括clean。

- **画质：** 报告FID/CLIP等；本轮未摘录能与该主表逐项配对的质量数值。

- **计算与存储开销：** 扩散反演+GNR+融合器；神经恢复不取消反演成本。

- **原文定位：** Table 1；Appendix D.1–D.4。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/SunnierLee/GaussMarker](https://github.com/SunnierLee/GaussMarker)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-gaussian_shading"></a>

## 10. Gaussian Shading: Provable Performance-Lossless Image Watermarking for Diffusion Models
作者：Yang, Zijin、Zeng, Kai、Chen, Kejiang、Fang, Han、Zhang, Weiming、Yu, Nenghai

单位：University of Science and Technology of China；National University of Singapore

类别：图像 · 高斯采样／training-free

发表：CVPR 2024；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2404.04956) · [发表依据](https://openaccess.thecvf.com/content/CVPR2024/html/Yang_Gaussian_Shading_Provable_Performance-Lossless_Image_Watermarking_for_Diffusion_Models_CVPR_2024_paper.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 256-bit；SD1.4/2.0/2.1；每类检测1,000图；TPR@理论阈值FPR=10⁻⁶与BA。

- **攻击与强度：** 常规空间/值域失真，另神经压缩与反演攻击；主表Adversarial是该攻击集合均值。

- **原论文代表结果：** SD2.1：clean BA=.9999；攻击平均BA=.9724、TPR=.996。SD1.4对应BA=.9753、TPR=.997。

- **薄弱项与适用边界：** 97% BA不能代表256-bit全恢复；几何重对齐、不同cipher/key复用设定和后续伪造攻击必须另外验证。

- **画质：** SD2.1 FID25.20±.22 vs无水印25.23±.18；分布比较不等于配对图像一致。

- **计算与存储开销：** 需要反演；原论文使用50步反演设置；不将后续OSI加速当作原方法速度。

- **原文定位：** §4.1–4.5；Table 1、4。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/bsmhmmlf/Gaussian-Shading](https://github.com/bsmhmmlf/Gaussian-Shading)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-gs_plus"></a>

## 11. Gaussian Shading++: Rethinking the Realistic Deployment Challenge of Performance-Lossless Image Watermark for Diffusion Models
作者：Yang, Zijin、Zhang, Xin、Chen, Kejiang、Zeng, Kai、Yao, Qiyi、Fang, Han、Zhang, Weiming、Yu, Nenghai

单位：University of Science and Technology of China；University of Siena；National University of Singapore

类别：图像 · 固定 key／双通道

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2504.15026) · [发表依据](https://arxiv.org/abs/2504.15026)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 256-bit GS通道；PRC另传seed；第三方场景拆32-bit身份+224-bit签名；检测500图，归属1,000用户×5图。

- **攻击与强度：** 7种传统扰动与神经移除；另固定key、CFG变化、公开验证设定。

- **原论文代表结果：** 作者在FPR=10⁻¹³理论阈值下，7种情形中5种TPR≥.97，Gaussian noise=.918；百万候选归属下noise为92.26%。

- **薄弱项与适用边界：** 500正样本不能经验确认10⁻¹³误报率；签名全正确要求更严格，加入ECDSA后blur/median filtering明显退化。

- **画质：** 报告多批FID/CLIP及80,000 latent统计检验；此处不把分布检验当作攻击恢复结果。

- **计算与存储开销：** Exact inversion+PRC解header+软判决；RTX A6000，秒数本轮未核实。

- **原文定位：** §V-A/V-B；Fig.6；Table I。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-prc"></a>

## 12. An Undetectable Watermark for Generative Image Models
作者：Gunn, Sam、Zhao, Xuandong、Song, Dawn

单位：UC Berkeley

类别：图像 · PRC／training-free

发表：ICLR 2025；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2410.07369) · [发表依据](https://proceedings.iclr.cc/paper_files/paper/2025/hash/1331202ea3bb0a53ae897af0bb16e309-Abstract-Conference.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 主实验512-bit；COCO/SDP各500图设置；检测TPR@1%FPR；无攻击另展示至2,500-bit。

- **攻击与强度：** JPEG、裁剪、噪声、blur等；神经压缩、扩散再生成、embedding/surrogate攻击。

- **原论文代表结果：** 无攻击TPR=1；JPEG Q20后TPR=.94（攻击图PSNR28.39 dB）；作者报告保持FID<70的所测移除攻击未使TPR低于.99。

- **薄弱项与适用边界：** TPR不是512-bit整消息恢复；2,500-bit容量不能与512-bit攻击协议混用。LDPC具体参数的安全性另见2026密码分析。

- **画质：** 原文分别报告FID/CLIP/Inception与固定prompt多样性；JPEG攻击质量与写入质量是两回事。

- **计算与存储开销：** 反演与PRC解码；编码可轻量，但提取不只一次符号比较。

- **原文定位：** §4.1–4.4；Fig.4–5、14；Table 1–2。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/XuandongZhao/PRC-Watermark](https://github.com/XuandongZhao/PRC-Watermark)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到

涉及 LDPC 实例时同时阅读 USENIX Security 2026 的具体参数安全分析。

<a id="paper-wouaf"></a>

## 13. WOUAF: Weight Modulation for User Attribution and Fingerprinting in Text-to-Image Diffusion Models
作者：Kim, Changhoon、Min, Kyle、Patel, Maitreya、Cheng, Sheng、Yang, Yezhou

单位：Arizona State University；Intel Labs

类别：图像 · 权重调制／用户指纹

发表：CVPR 2024；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2306.04744) · [发表依据](https://openaccess.thecvf.com/content/CVPR2024/html/Kim_WOUAF_Weight_Modulation_for_User_Attribution_and_Fingerprinting_in_Text-to-Image_CVPR_2024_paper.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 默认32-bit fingerprint；容量实验16/32/64/128维；MS-COCO、LAION；作者“attribution accuracy”是按bit比对的准确率。

- **攻击与强度：** 带攻击训练与不带攻击训练分开；超出训练强度的crop30%、rotation±40°、blur9、brightness±.4、noise.3、erase30%。

- **原论文代表结果：** robust WOUAF-all：crop .946、rotate .923、blur .657、brightness .975、noise .970、erase .991。

- **薄弱项与适用边界：** blur仍明显降低；不能把Table1的.99直接解释为百万用户整身份99%正确。

- **画质：** WOUAF-all基线COCO FID24.42；组合攻击训练版本FID26.85，显示鲁棒性/画质权衡。

- **计算与存储开销：** 每用户参数生成<1 s是参数调制时间，不是图像生成/提取总耗时。

- **原文定位：** §4；Table 1–2；Appendix C.7 Table 6–8。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/kylemin/WOUAF](https://github.com/kylemin/WOUAF)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://huggingface.co/spaces/wouaf/WOUAF-Text-to-Image](https://huggingface.co/spaces/wouaf/WOUAF-Text-to-Image)



<a id="paper-aqualora"></a>

## 14. AquaLoRA: Toward White-box Protection for Customized Stable Diffusion Models via Watermark LoRA
作者：Feng, Weitao、Zhou, Wenbo、He, Jiyan、Zhang, Jie、Wei, Tianyi、Li, Guanlin、Zhang, Tianwei、Zhang, Weiming、Yu, Nenghai

单位：University of Science and Technology of China；Nanyang Technological University

类别：图像 · 主干 LoRA／学习型

发表：ICML 2024；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2405.11135) · [发表依据](https://proceedings.mlr.press/v235/feng24k.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 48-bit；SD1.5及25个定制模型；定制模型各100图；TPR@FPR=10⁻⁶与BA。

- **攻击与强度：** color jitter、crop&resize、blur、noise、JPEG、两种diffusion denoising；另sampler/CFG/VAE替换。

- **原论文代表结果：** SD：clean BA95.79%；攻击均值91.86%；JPEG94.92%、Denoising87.58%、Denoising-v2 86.83%；对应平均TPR=.906。

- **薄弱项与适用边界：** clean也不是每条48-bit必然全对；跨定制模型平均攻击BA90.27%、TPR=.861。

- **画质：** SD FID24.88 vs24.26；DreamSim .201，生成中改变轨迹会放大配对差异。

- **计算与存储开销：** LoRA可合并权重，省去迭代反演；训练和消息调制成本需另计。

- **原文定位：** Table 1–4；§5.1–5.3；Appendix C.2。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/Georgefwt/AquaLoRA](https://github.com/Georgefwt/AquaLoRA)
- HF 水印模型：[https://huggingface.co/georgefen/AquaLoRA-Models](https://huggingface.co/georgefen/AquaLoRA-Models)
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-wam"></a>

## 15. Watermark Anything with Localized Messages
作者：Sander, Tom、Fernandez, Pierre、Durmus, Alain、Furon, Teddy、Douze, Matthijs

单位：Meta FAIR；CMAP, École polytechnique

类别：图像 · 局部后处理

发表：ICLR 2025；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2411.07231) · [发表依据](https://proceedings.iclr.cc/paper_files/paper/2025/hash/c5ee1911dffe4886367eee7fca314235-Abstract-Conference.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 32-bit；COCO/DIV2K；像素级检测与局部消息聚类；不能只看整图检测。

- **攻击与强度：** 几何、值域、inpainting、splicing；另DiffPure与VAE重建压力测试。

- **原论文代表结果：** COCO：geometry TPR99.3%/BA91.8%；inpainting97.9%/99.2%；splicing100%/95.3%，报告FPR .04%。

- **薄弱项与适用边界：** DiffPure攻击图PSNR24.9 dB时BA49.1%，接近随机；局部拼接鲁棒不等于强再生成鲁棒。

- **画质：** COCO PSNR38.3 dB、SSIM .99、LPIPS .04。

- **计算与存储开销：** 局部extractor与聚类，额外同步/定位开销；本轮未核实统一硬件时间。

- **原文定位：** Table 1–2；Appendix Table 9；§5局部水印。

### 官方资源

- 项目主页：[https://pierrefdz.github.io/publications/watermark-anything/](https://pierrefdz.github.io/publications/watermark-anything/)
- 官方代码：[https://github.com/facebookresearch/watermark-anything](https://github.com/facebookresearch/watermark-anything)
- HF 水印模型：[https://huggingface.co/facebook/watermark-anything](https://huggingface.co/facebook/watermark-anything)
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-vine"></a>

## 16. Robust Watermarking Using Generative Priors Against Image Editing: From Benchmarking to Advances
作者：Lu, Shilin、Zhou, Zihan、Lu, Jiayou、Zhu, Yuanzhi、Kong, Adams Wai-Kin

单位：Nanyang Technological University；ETH Zürich

类别：图像 · 生成先验后处理／编辑评测

发表：ICLR 2025；作者 arXiv 接收说明。未核实展示类型。

[论文](https://arxiv.org/abs/2410.18775) · [发表依据](https://arxiv.org/abs/2410.18775)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 100-bit；主表512×512；画质10,000图，每编辑方式5,000图跨难度平均；TPR@.1%FPR。

- **攻击与强度：** 随机/确定性再生成、Instruct-Pix2Pix、UltraEdit、MagicBrush、局部inpainting、SVD图生视频。

- **原论文代表结果：** VINE-R：stochastic regen99.66%、Pix2Pix97.46%、global UltraEdit86.86%、SVD I2V36.33%。

- **薄弱项与适用边界：** 强图像编辑表现不等于I2V鲁棒；36.33%是检测率而非整消息恢复。Base与Robust不要混用。

- **画质：** Robust PSNR37.34 dB、LPIPS .0063；Base40.51 dB/.0029，存在代价。

- **计算与存储开销：** Table7 VINE运行.0795 s/图、GPU内存4,982 MB（论文计时口径）；未按视频长度外推。

- **原文定位：** Table 1；Appendix Table 6–7。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/Shilin-LU/VINE](https://github.com/Shilin-LU/VINE)
- HF 水印模型：[https://huggingface.co/Shilin-LU/VINE-B-Enc](https://huggingface.co/Shilin-LU/VINE-B-Enc)；[https://huggingface.co/Shilin-LU/VINE-B-Dec](https://huggingface.co/Shilin-LU/VINE-B-Dec)；[https://huggingface.co/Shilin-LU/VINE-R-Enc](https://huggingface.co/Shilin-LU/VINE-R-Enc)；[https://huggingface.co/Shilin-LU/VINE-R-Dec](https://huggingface.co/Shilin-LU/VINE-R-Dec)
- 数据集／评测资源：[https://huggingface.co/datasets/Shilin-LU/W-Bench](https://huggingface.co/datasets/Shilin-LU/W-Bench)
- 其他官方资源：本轮未找到



<a id="paper-wmar"></a>

## 17. Watermarking Autoregressive Image Generation
作者：Jovanović, Nikola、Labiad, Ismail、Souček, Tomáš、Vechev, Martin、Fernandez, Pierre

单位：Meta FAIR；ETH Zurich；Université Paris-Saclay

类别：图像 · AR token 水印

发表：NeurIPS 2025；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2506.16349) · [发表依据](https://papers.neurips.cc/paper_files/paper/2025/hash/67cef321196556c4f1e17989ed7a8adb-Abstract-Conference.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** AR零bit检测；Taming256、Chameleon512、RAR-XL256；TPR@1%FPR，Base/FT/Augs/Sync分开。

- **攻击与强度：** valuemetric、geometric、adversarial purification、neural compression。

- **原论文代表结果：** Chameleon完整FT+Augs+Sync：clean .97、value .76、geometry .64、purification .81、neural compression .86。

- **薄弱项与适用边界：** 无Sync的FT+Augs几何TPR仅.02；Sync提高几何性能，但clean/value也有退化，不能只摘最高列。

- **画质：** 报告FID等与微调强度权衡；本轮未提取完整版本配对画质数字。

- **计算与存储开销：** 无需扩散反演，但包含tokenizer和同步器；有专门训练。

- **原文定位：** Table 2；Appendix E.2/F。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/facebookresearch/wmar](https://github.com/facebookresearch/wmar)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://dl.fbaipublicfiles.com/wmar/finetunes/chameleon7b_decoder_ft_delta.pth](https://dl.fbaipublicfiles.com/wmar/finetunes/chameleon7b_decoder_ft_delta.pth)；[https://dl.fbaipublicfiles.com/wmar/finetunes/chameleon7b_encoder_ft_delta.pth](https://dl.fbaipublicfiles.com/wmar/finetunes/chameleon7b_encoder_ft_delta.pth)



<a id="paper-bitmark"></a>

## 18. BitMark: Watermarking Bitwise Autoregressive Image Generative Models
作者：Kerner, Louis、Meintz, Michel、Zhao, Bihe、Boenisch, Franziska、Dziedzic, Adam

单位：CISPA Helmholtz Center for Information Security

类别：图像 · bitwise AR／radioactivity

发表：NeurIPS 2025；作者 arXiv 接收说明。未核实展示类型。

[论文](https://arxiv.org/abs/2506.21209) · [发表依据](https://arxiv.org/abs/2506.21209)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 零bit；Infinity-2B δ=2、Infinity-8B与Instella δ=1.5；指标TPR@1%FPR。

- **攻击与强度：** noise、blur、color、rotate、crop、JPEG、flip、VAE重建、CtrlRegen+、watermarks-in-the-sand。

- **原论文代表结果：** Infinity-2B：clean100%、rotate20.1%、crop98.8%、CtrlRegen+91.6%；8B对应rotate57.6%、CtrlRegen+30.4%。

- **薄弱项与适用边界：** 跨backbone鲁棒性差别很大；radioactivity实验不等于单图任意message恢复。

- **画质：** Table1按logit bias δ报告生成质量；提高δ的质量代价不能忽略。

- **计算与存储开销：** 采样时改logits，读出需重tokenize；本轮未核实统一端到端延迟。

- **原文定位：** Table 1–4；§4.3。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/sprintml/BitMark](https://github.com/sprintml/BitMark)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-syncseal"></a>

## 19. Geometric Image Synchronization with Deep Watermarking
作者：Fernandez, Pierre、Souček, Tomáš、Jovanović, Nikola、Elsahar, Hady、Rebuffi, Sylvestre-Alvise、Lacatusu, Valeriu、Tran, Tuan、Mourachko, Alexandre

单位：Meta FAIR；ETH Zurich

类别：图像 · 几何同步

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2509.15208) · [发表依据](https://arxiv.org/abs/2509.15208)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 同步模块，自己不承担自由payload；Table4：512图像后处理BA、256生成图像TPR@1%FPR分开。

- **攻击与强度：** horizontal flip、rotation30°、crop .5、perspective .3；同步误差另用角点距离。

- **原论文代表结果：** TrustMark+Sync BA：rotate .99、crop .92、perspective .97；无Sync对应.50/.53/.51。WMAR+Sync平均TPR .97。

- **薄弱项与适用边界：** 这是组合系统增益；不能把同步模块的角点精度当消息恢复率，也不能忽略其额外训练/信号。

- **画质：** 模块Table3 PSNR43.9 dB、SSIM .994。

- **计算与存储开销：** 模块embed/extract各12 ms（论文Table3口径），还需原水印系统的写入/提取。

- **原文定位：** Table 2–4。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/facebookresearch/wmar/tree/main/syncseal](https://github.com/facebookresearch/wmar/tree/main/syncseal)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://dl.fbaipublicfiles.com/wmar/syncseal/paper/syncmodel.jit.pt](https://dl.fbaipublicfiles.com/wmar/syncseal/paper/syncmodel.jit.pt)



<a id="paper-dvmark"></a>

## 20. DVMark: A Deep Multiscale Framework for Video Watermarking
作者：Luo, Xiyang、Li, Yinxiao、Chang, Huiwen、Liu, Ce、Milanfar, Peyman、Yang, Feng

单位：Google Research

类别：视频 · 多尺度后处理

发表：IEEE Transactions on Image Processing；Google Research 页面标注 2023，正式卷期年份待核实。未核实展示类型。

[论文](https://arxiv.org/abs/2104.12734) · [发表依据](https://research.google/pubs/dvmark-a-deep-multiscale-network-for-video-watermarking/)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 96-bit；500随机视频；训练片段16帧；主指标BA；另测试未知位置水印片段插入。

- **攻击与强度：** H.264、crop、frame drop、swap、average、blur、noise、hue；把16帧有标记片段插入无标记背景。

- **原论文代表结果：** 720帧背景：带定位detector读出BA90.02%，不带定位52.14%；60帧背景分别99.62%/85.19%。

- **薄弱项与适用边界：** 定位可以缓解“噪声片段淹没”，但背景加长仍下降；不是90.02%的96-bit整消息恢复。

- **画质：** Table2 PSNR37.0 dB、SSIM .985。

- **计算与存储开销：** 需要检测预筛选与视频decoder；本轮未核实完整计时。

- **原文定位：** Table 1–2、5；§4视频编辑应用。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-videoseal"></a>

## 21. Video Seal: Open and Efficient Video Watermarking
作者：Fernandez, Pierre、Elsahar, Hady、Yalniz, I. Zeki、Mourachko, Alexandre

单位：Meta FAIR

类别：视频 · 后处理

发表：预印本；本轮未确认会议或期刊录用。未核实展示类型。

[论文](https://arxiv.org/abs/2412.09492) · [发表依据](https://arxiv.org/abs/2412.09492)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 原论文96-bit checkpoint；SA-V，k=4传播；从前3秒读出。不同于后续仓库256-bit版本。

- **攻击与强度：** 值域、几何、视频codec、组合攻击；各类别内部跨强度平均。

- **原论文代表结果：** SA-V BA：clean .99、value .90、geometry .85、compression .85、combined .73。

- **薄弱项与适用边界：** 组合攻击是明显薄弱项；该结果未证明未知多message拼接定位或分钟级流式提取。

- **画质：** 视频PSNR48.02 dB、SSIM .998。

- **计算与存储开销：** Table6每1秒视频：GPU写入.42 s、提取.11 s；CPU1.14/.69 s；20视频平均，非每帧延迟。

- **原文定位：** Table 4–6；Appendix B.2。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/facebookresearch/videoseal](https://github.com/facebookresearch/videoseal)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://dl.fbaipublicfiles.com/videoseal/y_256b_img.pth](https://dl.fbaipublicfiles.com/videoseal/y_256b_img.pth)

官方仓库同时含后续 Pixel Seal 等模型；使用时固定所选 checkpoint，不能混用不同版本结果。

<a id="paper-pixelseal"></a>

## 22. Pixel Seal: Adversarial-only training for invisible image and video watermarking
作者：Souček, Tomáš、Fernandez, Pierre、Elsahar, Hady、Rebuffi, Sylvestre-Alvise、Lacatusu, Valeriu、Tran, Tuan、Sander, Tom、Mourachko, Alexandre

单位：Meta FAIR

类别：图像／视频 · 后处理

发表：预印本；本轮未确认会议或期刊录用。未核实展示类型。

[论文](https://arxiv.org/abs/2512.16874) · [发表依据](https://arxiv.org/abs/2512.16874)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 256-bit；Meta AI/SA-1b图像、MovieGen/SA-V视频；BA与−log10(p)分列。

- **攻击与强度：** 值域、几何、JPEG、H.264/H.265/H264rgb、组合；视频与图像攻击集合不同。

- **原论文代表结果：** SA-V：clean1、geometry .98、compression .86、combined .68。视频附录：H264 CRF23/40/50 BA=1/.77/.52。

- **薄弱项与适用边界：** 强压缩与组合仍接近随机；高几何鲁棒性不代表所有攻击强于其他版本。

- **画质：** Table2所列质量协议PSNR48.9 dB、SSIM .9905；不与视频攻击表跨数据集硬配对。

- **计算与存储开销：** 可使用时间传播；需要同时报告传播间隔与质量/鲁棒性，论文Table4有该消融。

- **原文定位：** Table 1–4；Appendix逐攻击表。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/facebookresearch/videoseal](https://github.com/facebookresearch/videoseal)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://dl.fbaipublicfiles.com/videoseal/pixelseal/checkpoint.pth](https://dl.fbaipublicfiles.com/videoseal/pixelseal/checkpoint.pth)



<a id="paper-videoshield"></a>

## 23. VideoShield: Regulating Diffusion-based Video Generation Models via Watermarking
作者：Hu, Runyi、Zhang, Jie、Li, Yiming、Li, Jiwei、Guo, Qing、Qiu, Han、Zhang, Tianwei

单位：Nanyang Technological University；A*STAR (CFAR / IHPC)；Zhejiang University；Tsinghua University

类别：视频 · 噪声编码／training-free

发表：ICLR 2025（官方论文集）。未核实展示类型。

[论文](https://arxiv.org/abs/2501.14195) · [发表依据](https://proceedings.iclr.cc/paper_files/paper/2025/hash/8227285e32f70e07fa3a247f3a48006d-Abstract-Conference.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 512-bit；ModelScope与SVD；主表BA；时间篡改定位是另一任务。

- **攻击与强度：** MPEG-4、frame average/swap、Gaussian noise/blur、median、salt&pepper、crop、random drop、resize、brightness。

- **原论文代表结果：** ModelScope攻击平均BA .984，SVD .959；SVD Gaussian noise .768、salt&pepper .897、MPEG4 .984。

- **薄弱项与适用边界：** 附录Random Drop不可直接解释为未知删帧后的盲payload恢复；变帧数、模板形状和原序列侧信息需另查。

- **画质：** 主表综合video quality：MS .806、SVD .836；这是论文指标均值，不是PSNR。

- **计算与存储开销：** 初始采样+整段反演；论文结果不等于我们H20实测，也未证明长片长提取成本固定。

- **原文定位：** Table 1；Appendix E.2 Table 11；时间定位Table 2。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/hurunyi/VideoShield](https://github.com/hurunyi/VideoShield)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-videomark"></a>

## 24. VideoMark: A Distortion-Free Robust Watermarking Framework for Video Diffusion Models
作者：Hu, Xuming、Li, Hanqian、Li, Jungang、Huang, Yu、Liu, Shuliang、Zheng, Qi、Chen, Junhao、Liu, Aiwei

单位：Hong Kong University of Science and Technology (Guangzhou)；Tsinghua University

类别：视频 · PRC／时间匹配

发表：预印本；本轮未确认会议或期刊录用。未核实展示类型。

[论文](https://arxiv.org/abs/2504.16359) · [发表依据](https://arxiv.org/abs/2504.16359)

### 鲁棒性、画质与开销

- **评测协议与 payload：** arXiv v3；ModelScope/I2VGen-XL；clean容量可512-bit/帧，空间攻击主结果用32-bit/帧；TMM使用登记序列。

- **攻击与强度：** swap/insert/drop；空间噪声、blur等；16→32帧长度外推。

- **原论文代表结果：** I2V空间攻击平均BA .911，Gaussian blur .857；时间匹配准确率swap/insert/drop=.996/.989/.996。

- **薄弱项与适用边界：** 16→32帧，I2V提取BA .997→.816、T2V1→.925；TMM匹配准确率不等于未知消息的盲整条恢复。

- **画质：** 论文报告随长度变化的视频质量；这里不把classifier接近50%的隐蔽性指标当作画质。

- **计算与存储开销：** 反演+PRC+序列匹配，存储与片长影响；本轮未核实相同硬件下逐阶段秒数。

- **原文定位：** §5.2–5.3；Table 3–6；Fig.5–7。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/KYRIE-LI11/VideoMark](https://github.com/KYRIE-LI11/VideoMark)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://github.com/KYRIE-LI11/VideoMark/blob/9f8d78b73ab9f9f055651b1b4f37d68bdb05e7be/embedding_and_extraction.py](https://github.com/KYRIE-LI11/VideoMark/blob/9f8d78b73ab9f9f055651b1b4f37d68bdb05e7be/embedding_and_extraction.py)；[https://github.com/KYRIE-LI11/VideoMark/blob/9f8d78b73ab9f9f055651b1b4f37d68bdb05e7be/utils.py](https://github.com/KYRIE-LI11/VideoMark/blob/9f8d78b73ab9f9f055651b1b4f37d68bdb05e7be/utils.py)

精读采用 arXiv v3（2025-11-16）；官方源码快照 9f8d78b73ab9f9f055651b1b4f37d68bdb05e7be 的时间匹配与论文描述存在差别。TMLR under review 不作为接收证据。

<a id="paper-lvmark"></a>

## 25. LVMark: Robust Watermark for Latent Video Diffusion Models
作者：Jang, Youngdong、Jang, MinHyuk、Lee, JaeHyeok、Yang, Feng、Oh, Gyeongrok、Jeong, Jongheon、Kim, Sangpil

单位：Korea University；Google DeepMind

类别：视频 · VAE 权重调制

发表：IEEE Transactions on Information Forensics and Security 2026；21:4908–4923；DOI 10.1109/TIFS.2026.3688194。未核实展示类型。

[论文](https://arxiv.org/abs/2412.09122) · [发表依据](https://pure.korea.ac.kr/en/publications/lvmark-robust-watermark-for-latent-video-diffusion-models/)

### 鲁棒性、画质与开销

- **评测协议与 payload：** OpenSora/DynamiCrafter；主对比32-bit；部分消融是其他容量/设置，不能混在同一行。

- **攻击与强度：** resize50%、crop50%、rotate30°、noise .05、JPEG50、insert3、drop/swap .5、H264 CRF24、组合；另model attacks。

- **原论文代表结果：** 主表OpenSora：clean99.99%、H26499.84%、drop99.99%、combined99.83%；DynamiCrafter combined99.74%。

- **薄弱项与适用边界：** 强压缩消融另一配置：CRF30 BA97.32%/98.05%；未经统一配置不能与主表近100%直接拼接。

- **画质：** 主表PSNR32.65/32.22 dB，FVD63.70/43.27；BA不等于整消息恢复。

- **计算与存储开销：** 学习型decoder写入与直接reader；本轮未核实统一GPU时间/显存。

- **原文定位：** 主比较质量表、Image/Video Attack表；压缩强度消融表。

### 官方资源

- 项目主页：[https://kuai-lab.github.io/lvmark2024/](https://kuai-lab.github.io/lvmark2024/)
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-spdmark"></a>

## 26. SPDMark: Selective Parameter Displacement for Robust Video Watermarking
作者：Fares, Samar、Tastan, Nurbek、Nandakumar, Karthik

单位：Mohamed bin Zayed University of Artificial Intelligence；Michigan State University

类别：视频 · decoder 参数字典

发表：CVPR 2026。未核实展示类型。

[论文](https://arxiv.org/abs/2512.12090) · [发表依据](https://openaccess.thecvf.com/content/CVPR2026/html/Fares_SPDMark_Selective_Parameter_Displacement_for_Robust_Video_Watermarking_CVPR_2026_paper.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SVD-XT 28×25 bit、ModelScope28×16 bit；frame-key匹配；指标平均BA。

- **攻击与强度：** 空间/值域、drop/swap/insert/trim、重压缩、screen recording、STTN、subtitle、crop&drop；额外整帧再生成。

- **原论文代表结果：** SVD-XT：clean .995，攻击平均 .935；screenrec .837、blur .847、crop&drop .856；100%帧diffusion regen(step60) BA=.802。

- **薄弱项与适用边界：** 需要base key与原始长度等登记信息；整帧再生成后可检测不等于28×T bit完整恢复。

- **画质：** SVD-XT主体一致性.966、背景一致性.958、运动平滑.975；不要与PSNR互换。

- **计算与存储开销：** 无需扩散反演；VAE参数字典写入，frame-level匹配成本仍随长度变化；统一秒数未核实。

- **原文定位：** Table 1–2；Appendix Table5；提取协议。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/Samar-Fares/SPDMark](https://github.com/Samar-Fares/SPDMark)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://openaccess.thecvf.com/content/CVPR2026/supplemental/Fares_SPDMark_Selective_Parameter_CVPR_2026_supplemental.pdf](https://openaccess.thecvf.com/content/CVPR2026/supplemental/Fares_SPDMark_Selective_Parameter_CVPR_2026_supplemental.pdf)



<a id="paper-sigmark"></a>

## 27. SIGMark: Scalable In-Generation Watermark with Blind Extraction for Video Diffusion
作者：Zhu, Xinjie、Zhao, Zijing、Jin, Hui、Guo, Qingxiao、Ma, Yilong、Wang, Yunhao、Guo, Xiaobing、Zhang, Weifeng

单位：Lenovo Research

类别：视频 · PRC／因果 VAE 同步

发表：ICLR 2026（官方论文集）。未核实展示类型。

[论文](https://arxiv.org/abs/2603.02882) · [发表依据](https://proceedings.iclr.cc/paper_files/paper/2026/hash/f3f6f1739b646e0bd20111261ce23adb-Abstract-Conference.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** HunyuanVideo T2V/I2V；空间攻击512-bit，时间攻击512×16-bit，两种payload；BA。

- **攻击与强度：** Gaussian noise、compression、blur；drop、insert、clip；SGO自行分组。

- **原论文代表结果：** I2V空间：clean .98、noise .89、compression .84、blur .95；时间：clean .91、drop .81、insert .87、clip .85。

- **薄弱项与适用边界：** 时间列payload更大，不能与空间列当同一基线；.81 BA不等于8,192-bit全对。盲同步也未消除反演损失。

- **画质：** I2V 512-bit V-score .472，无水印.463；512×16-bit .488（作者综合分数）。

- **计算与存储开销：** 光流分段+滑窗检测+反演；提取窗口搜索数量影响成本，具体统一耗时未核实。

- **原文定位：** Table 1–3；§4.3。

### 官方资源

- 项目主页：[https://jeremyzhao1998.github.io/SIGMark-release/](https://jeremyzhao1998.github.io/SIGMark-release/)
- 官方代码：[https://github.com/JeremyZhao1998/SIGMark-release](https://github.com/JeremyZhao1998/SIGMark-release)
- HF 水印模型：本轮未找到
- 数据集／评测资源：[https://github.com/Vchitect/VBench/tree/master/VBench-2.0/prompts](https://github.com/Vchitect/VBench/tree/master/VBench-2.0/prompts)；[https://github.com/JeremyZhao1998/JeremyZhao1998.github.io/blob/master/images/2026-SIGMark/VBench2_aug_img_prompt.zip](https://github.com/JeremyZhao1998/JeremyZhao1998.github.io/blob/master/images/2026-SIGMark/VBench2_aug_img_prompt.zip)
- 其他官方资源：本轮未找到



<a id="paper-skeda"></a>

## 28. SKeDA: A Generative Watermarking Framework for Text-to-video Diffusion Models
作者：Yang, Yang、Zou, Xinze、Ma, Zehua、Fang, Han、Zhang, Weiming

单位：Anhui University；University of Science and Technology of China；National University of Singapore

类别：视频 · 置换 key／差分 attention

发表：预印本；本轮未确认会议或期刊录用。未核实展示类型。

[论文](https://arxiv.org/abs/2603.00194) · [发表依据](https://arxiv.org/abs/2603.00194)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 每方法1,000测试视频；指标BA；本轮未核实该对比表payload与主干版本的完整对应。

- **攻击与强度：** frame average N3、drop/swap p=.5、crop p=.7、noise σ=.04、blur σ2、H264 CRF30；再测压缩强度。

- **原论文代表结果：** 平均BA .9853；drop .9990、crop .9585、H264 CRF30 .9687。

- **薄弱项与适用边界：** 该组常规扰动不覆盖未知长流起点、任意语义编辑与多message拼接；不能从均值外推。

- **画质：** FVD361.3、CLIP .3345、综合视频质量.7898，均限论文设置。

- **计算与存储开销：** 采样/反演与额外attention处理；本轮未核实逐阶段延迟。

- **原文定位：** Table I–II；H264压缩强度表。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-cover"></a>

## 29. COVER: Codec-Robust Video Watermarking with Generative Video Priors
作者：Cao, Yuxin、Yang, Hao、Ding, Ziqi、Hao, Jie、Song, Wei

单位：National University of Singapore；Beijing University of Posts and Telecommunications；University of New South Wales

类别：视频 · VAE latent 后处理

发表：预印本；本轮未确认会议或期刊录用。未核实展示类型。

[论文](https://arxiv.org/abs/2609.26236) · [发表依据](https://arxiv.org/abs/2609.26236)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 8-bit；16帧；500视频；四codec×3强度=12设置；BA与verifier接受率分开。

- **攻击与强度：** AV1 CRF45/55/63；H26423/35/45；H26526/40/50；VP9 CQ35/45/55，真实codec。

- **原论文代表结果：** 平均BA93.72%；H26445为85.29%、H26550最差73.72%；同套设置verifier接受率平均71.13%。

- **薄弱项与适用边界：** BA改善不等于检测指标最优；该文接受率使用其verifier定义，不是统一FPR下TPR。8-bit结果不能与512-bit直接排名。

- **画质：** 主表PSNR28.30 dB、SSIM .855；须将VAE重建损失和水印增量损失分开。

- **计算与存储开销：** VAE encode/decode+水印网络；本轮未核实统一延迟和显存。

- **原文定位：** §5.1；Table 1；Appendix Table4。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-mave"></a>

## 30. mAVE: A Watermark for Joint Audio-Visual Generation Models
作者：Si, Luyang、Pan, Leyi、Ma, Dongsheng、Wen, Lijie

单位：School of Software, Tsinghua University

类别：音视频 · 联合生成扩展

发表：预印本；本轮未确认会议或期刊录用。未核实展示类型。

[论文](https://arxiv.org/abs/2603.07090) · [发表依据](https://arxiv.org/abs/2603.07090)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 512-bit+32-bit索引；LTX-2/MOVA；250 prompts×4 seeds=1,000 AV样本；256²/24fps；登记侧有secret库。

- **攻击与强度：** video frameAvg N3/noise.1/blur/resize.3；audio MP3 64k、lowpass8k、resample16→8k、noise20dB、8-bit量化；AV swap。

- **原论文代表结果：** LTX-2 T2AV clean视频/音频BA=.936/.915；攻击video noise .892、S&P .855；audio MP3 .85、noise .77。swap认证accuracy99.9%。

- **薄弱项与适用边界：** 绑定认证99.9%不等于512-bit恢复99.9%；作者明确固定重复因子下帧率变化仍是限制。

- **画质：** VBench项均值.834 vs clean .835；CLAP .426 vs .442；不能只摘均值宣称所有维度无损。

- **计算与存储开销：** 联合ODE反演与服务端索引；库存储、音视频总提取时间未在此统一核实。

- **原文定位：** §5.1–5.5；Table 1–4。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-osi"></a>

## 31. OSI: One-step Inversion Excels in Extracting Diffusion Watermarks
作者：Chen, Yuwei、He, Zhenliang、Tang, Jia、Kan, Meina、Shan, Shiguang

单位：Institute of Computing Technology, CAS；University of Chinese Academy of Sciences

类别：图像 · 学习型单步提取

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2602.09494) · [发表依据](https://arxiv.org/abs/2602.09494)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SD2.1，4×64×64 latent；按空间重复因子 f_hw=1/2/4/8分别评估；BA与TPR@10⁻⁶分开。

- **攻击与强度：** random drop/crop、resize、JPEG、brightness、blur、Gaussian/median/S&P；另压缩与embedding攻击。

- **原论文代表结果：** f_hw=4：clean BA .9996，攻击平均 .9491，TPR .9986；f_hw=1：BA .7364而TPR .9991。

- **薄弱项与适用边界：** 高TPR可以与较低bit恢复共存；payload/redundancy变化会改变结论，不能只摘99.9%检测。

- **画质：** 仅替换reader时不新增写入画质损失；沿用相应GS写入设置。

- **计算与存储开销：** A100提取.06 s vs原GS 1.52 s；FLOPs1.92T vs41.3T，代价是离线训练reader。

- **原文定位：** Table 1–3；Appendix逐攻击表。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到

提取网络需要训练；不能因其适配 Gaussian Shading 就将整套方法列为 training-free。

<a id="paper-sem_bind"></a>

## 32. SemBind: Binding Diffusion Watermarks to Semantics Against Black-Box Forgery Attacks
作者：Zhang, Xin、Yang, Zijin、Chen, Kejiang、Ma, Linfeng、Zhang, Weiming、Yu, Nenghai

单位：University of Science and Technology of China

类别：图像 · 语义绑定／防伪造

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2601.20310) · [发表依据](https://arxiv.org/abs/2601.20310)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 给TR/GS/PRC/GS++增加语义绑定；SDP与COCO；Imprint和Reprompt攻击，SD2.1/1.5代理。

- **攻击与强度：** 伪造优化50/100/150步；正常鲁棒性JPEG70、blur r3、noise.01、median7、resize.5。

- **原论文代表结果：** SDP、SD2.1代理、150步：GS伪造被接受率1→.07；但GS++为1→.49。正常失真GS-S平均检测.993、BA .98818。

- **薄弱项与适用边界：** 伪造表Det.越低越好，正常样本检测越高越好；GS++仍有49%伪造接受，不能称普遍解决。brightness×1.0是identity，不是强攻击。

- **画质：** Table1报告FID/CLIP；本轮未摘录与每一组合配置一一对应的质量数字。

- **计算与存储开销：** 引入语义表征/学习型绑定，不能计为原GS免费的密码替换；统一耗时未核实。

- **原文定位：** Table 1–5；§实验与攻击设置。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-angel"></a>

## 33. AngelFingerprint: A Traceable, Explainable, and White-Box Stealthy Watermark for Text-Guided Image Editing
作者：Kung, Bo-Han、Waseda, Futa、Chang, Ching-Chun、Echizen, Isao、Chen, Shang-Tse

单位：National Taiwan University；National Institute of Informatics, Japan

类别：图像 · 编辑溯源／语义 payload

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2609.04709) · [发表依据](https://arxiv.org/abs/2609.04709)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 768维CLIP-L语义payload；SD3-medium/UltraEdit；评价prompt Top-1/5/10、MRR，不是bit恢复。

- **攻击与强度：** JPEG Q90→10、noise .02→.1、color jitter、blur等；另weight fine-tuning/quantization。

- **原论文代表结果：** SD3 Top-1：clean .860、JPEG50 .810、JPEG20 .630、JPEG10 .430；noise σ=.1为.720。

- **薄弱项与适用边界：** 只能解释为给定候选集合中的prompt检索；候选规模/语义相似性影响结果，本轮未核实测试候选数。

- **画质：** Table3所选mid-band方案PSNR22.91 dB、LPIPS .299；不要只用语义相关性宣称像素不可见。

- **计算与存储开销：** LoRA与语义extractor，需要训练；本轮未核实独立提取延迟。

- **原文定位：** Table 2–3；Appendix攻击强度表；Table5。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-wave_mark"></a>

## 34. WaveMark: Robust Wavelet-Domain Image Watermarking for Diffusion Models
作者：Cao, Jie、Li, Qi、Cheong, Chaklam、Jin, Yutong、Yu, Enze、Zhang, Zelin、Ni, Jianbing

单位：Queen’s University；Nanjing University

类别：图像 · 小波噪声编码

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2610.12952) · [发表依据](https://arxiv.org/abs/2610.12952)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SD2.1；SDP和COCO每方法每数据集100图；主指标BA；本轮未确认主表payload长度。

- **攻击与强度：** 常规失真、50%crop、DA/VA/CtrlRegen+/NFPA；UnMarker、Imprint、NPA、MarkNull/MarkNull-A。

- **原论文代表结果：** clean BA100%；JPEG99.94%、crop99.75%；CtrlRegen+79.47%、NFPA54.18%、MarkNull88.66%。

- **薄弱项与适用边界：** NFPA接近随机，是比平均值更值得关注的失败项；小样本不能推定低概率失败和误报。

- **画质：** SDP FID153.926、CLIP-IQA .9244；100图FID有样本量限制，不与大样本FID硬比。

- **计算与存储开销：** 写入/读出需对应小波及反演流程；本轮未核实统一硬件时间。

- **原文定位：** §4；Table 1–2。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-claw"></a>

## 35. CLaW: Codec-Guided Adaptive Latent Watermarking for Traceable Diffusion Image Generation
作者：Song, Huangchao、Yu, Lingyun、Li, Cong、Jiang, Peiqi、Fang, Mingqi、Xie, Hongtao

单位：University of Science and Technology of China；Tianjin University

类别：图像 · 后段 latent 注入／预训练 codec

发表：NeurIPS 2026 接收；作者 arXiv 明确标注，未据此宣称论文集已出版。未核实展示类型。

[论文](https://arxiv.org/abs/2610.39160) · [发表依据](https://arxiv.org/abs/2610.39160)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 48-bit；SD3.5-medium/FLUX.1-dev，每方法每主干1,000图；512²/50步；F1、BA及用户归属分别报告。

- **攻击与强度：** 8类常规失真，组合变换、restoration、采样设置变动；百万候选用户识别。

- **原论文代表结果：** SD3.5攻击平均F1=.9922；附录同组平均BA=.9590；百万候选攻击后归属=.9649。

- **薄弱项与适用边界：** 检测F1接近1并不意味着48-bit全对；百万候选归属仍是登记库匹配，不是整消息恢复。

- **画质：** SD3.5 PSNR41.25 dB、FID35.70；FLUX PSNR41.06 dB。

- **计算与存储开销：** SD3.5总生成1.9339 s、读出.0115 s（论文配置）；这是总生成而非水印增量耗时，codec预训练另计。

- **原文定位：** Table 1–5；Appendix Table8、runtime。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到

需要预训练水印 codec；generation backbone 冻结与系统完全无训练不同。

<a id="paper-samp"></a>

## 36. SAMP: Self-Adaptive Margin Prioritization For Robust Diffusion Watermarking
作者：Xue, Yuhao、Zhou, Jiuan、Cheng, Yu、Yin, Zhaoxia

单位：East China Normal University；Shanghai Innovation Institute

类别：图像 · 自适应 margin

发表：预印本；本轮未确认正式录用。未核实展示类型。

[论文](https://arxiv.org/abs/2611.00069) · [发表依据](https://arxiv.org/abs/2611.00069)

### 鲁棒性、画质与开销

- **评测协议与 payload：** SD2.1；16-bit→RM(2,5)32符号；512²/50步，最后25步写入；M-ACC定义为完整消息恢复。

- **攻击与强度：** JPEG、noise、blur、crop、rotation、brightness、再生成；本轮未取得所有强度与独立测试数的明确清单。

- **原论文代表结果：** SDP M-ACC平均.993：rotation .98、再生成.97；COCO平均.990、rotation .96。

- **薄弱项与适用边界：** 主表平均包含clean；正文称完整消息准确率、结论又称bit recovery，术语存在不一致，按实验定义保留M-ACC。缺少强度细节不能用于强攻击排名。

- **画质：** SDP PSNR31.98 dB、SSIM .901、LPIPS .046；COCO32.18 dB/.907/.041。

- **计算与存储开销：** 总生成4.35 s，其中写入.21 s；提取.050 s；学习型坐标网络离线训练。硬件未在本轮核实。

- **原文定位：** §Experiment、Implementation Details；Table 1–3。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到

页面显示提交日期与 arXiv 编号月份不一致；按直接检索得到的近期稿收录，不据编号推定确切首发日。

<a id="paper-waves"></a>

## 37. WAVES: Benchmarking the Robustness of Image Watermarks
作者：An, Bang、Ding, Mucong、Rabbani, Tahseen、Agrawal, Aakriti、Xu, Yuancheng、Deng, Chenghao、Zhu, Sicheng、Mohamed, Abdirisak、Wen, Yuxin、Goldstein, Tom、Huang, Furong

单位：University of Maryland, College Park；SAP Labs, LLC

类别：评测 · 图像鲁棒性

发表：ICML 2024；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2401.08573) · [发表依据](https://proceedings.mlr.press/v235/an24a.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 评测框架，不是新水印；主测Tree-Ring、Stable Signature、StegaStamp；检测TPR@.1%FPR与百万用户识别。

- **攻击与强度：** 常规distortion、regeneration、adversarial；区分攻击者是否有模型/数据/代理训练权限。

- **原论文代表结果：** 结果以检测性能—画质退化曲线和Q@0.95P/Q@0.7P报告；不存在一个可跨所有水印引用的单一“WAVES恢复率”。

- **薄弱项与适用边界：** 不同攻击有不同的优势方法；单一平均BA会隐藏攻击与视觉损失的关系。

- **画质：** 同时约束PSNR/SSIM/LPIPS/FID等；Q为框架归一化质量退化，非原始PSNR。

- **计算与存储开销：** 攻击计算与水印读出计算分开；此条不套用写入/提取速度。

- **原文定位：** Table 2–3；Appendix Table5–6；Figure7。

### 官方资源

- 项目主页：[https://wavesbench.github.io/](https://wavesbench.github.io/)
- 官方代码：[https://github.com/umd-huang-lab/WAVES](https://github.com/umd-huang-lab/WAVES)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-blackbox"></a>

## 38. Black-Box Forgery Attacks on Semantic Watermarks for Diffusion Models
作者：Müller, Andreas、Lukovnikov, Denis、Thietke, Jonas、Fischer, Asja、Quiring, Erwin

单位：Ruhr University Bochum

类别：安全 · 伪造／移植

发表：CVPR 2025；正式论文集。未核实展示类型。

[论文](https://arxiv.org/abs/2412.03283) · [发表依据](https://openaccess.thecvf.com/content/CVPR2025/html/Muller_Black-Box_Forgery_Attacks_on_Semantic_Watermarks_for_Diffusion_Models_CVPR_2025_paper.html)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 攻击研究；一个合法参考图+SD2.1代理；GS用FPR10⁻⁶、TR用1%；多目标生成器，FPR口径不同。

- **攻击与强度：** Imprint-Forgery、Imprint-Removal、Reprompting，20–150优化步。

- **原论文代表结果：** SDXL目标、Imprint-F20步：GS检测/归属伪造成功 .99/.99；TR检测伪造 .43；GS攻击图PSNR23.27 dB。

- **薄弱项与适用边界：** 此处高“检测”是攻击成功；不应被误记为防御鲁棒。不同目标与预算不能直接平均。

- **画质：** 攻击扰动的PSNR/LPIPS与伪造成功率配对报告；不是水印写入质量。

- **计算与存储开销：** 额外优化预算20–150步，单个参考图并非零计算。

- **原文定位：** Table1–3；Appendix thresholds与完整实验表。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：[https://github.com/and-mill/semantic-forgery](https://github.com/and-mill/semantic-forgery)
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-lfm_attack"></a>

## 39. Exploring Weaknesses of Generative Image Watermarks against Latent Frequency Masking
作者：Aistov, Kirill、Abud, Khaled、Serzhenko, Irina、Kovalev, Egor、Yakushev, Aleksey、Akimenkov, Aleksandr、Obydenkov, Dmitry、Markin, Yury、Lavrushkin, Sergey、Vatolin, Dmitriy、Antsiferova, Anastasia

单位：MSU AI Institute；Trusted AI Research Center RAS

类别：安全 · latent frequency masking

发表：IEEE ICDM 2026 接收；作者 arXiv 明确标注。未核实展示类型。

[论文](https://arxiv.org/abs/2610.02010) · [发表依据](https://arxiv.org/abs/2610.02010)

### 鲁棒性、画质与开销

- **评测协议与 payload：** 攻击研究；DiffusionDB/COCO，多水印聚合；指标受害者TPR@1%FPR，越低攻击越有效。

- **攻击与强度：** latent频段mask，Gaussian/Diffusion两种替换；mask位置/半径按被攻击方法选择。

- **原论文代表结果：** DiffusionDB：LFM-Gaussian聚合TPR .36、PSNR21.6；LFM-Diffusion .44、PSNR28.4。COCO .32/21.2与.44/28.9。

- **薄弱项与适用边界：** 这是跨方法聚合，不能写成每一种水印都达到相同失败率；mask选择协议包含方法针对性。

- **画质：** 同时给LPIPS：DiffusionDB .119/.043；成功率需连同攻击画质报告。

- **计算与存储开销：** 不同替换路径计算不同；本轮未核实统一攻击延迟。

- **原文定位：** Table I；Figure3；§III-B2。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：本轮未找到



<a id="paper-ldpc_security"></a>

## 40. Cryptanalysis of LDPC-Based Pseudorandom Error-Correcting Codes
作者：Tianrui Wang、Anyu Wang、Tianshuo Cong、Delong Ran、Jinyuan Liu、Xiaoyun Wang

单位：Tsinghua University／BNRist；Zhongguancun Laboratory；Shandong University；National Financial Cryptography Research Center；Shandong Institute of Blockchain

类别：安全 · LDPC-PRC 密码分析

发表：USENIX Security 2026；正式论文集。未核实展示类型。

[论文](https://www.usenix.org/conference/usenixsecurity26/presentation/wang-tianrui) · [发表依据](https://www.usenix.org/conference/usenixsecurity26/presentation/wang-tianrui)

### 鲁棒性、画质与开销

- **评测协议与 payload：** LDPC-PRC具体构造/参数的密码分析，不是新的图像写入方法。

- **攻击与强度：** 结构恢复、无key检测、码字恢复与PGD移除；依赖样本访问、稀疏度t和码长n等条件。

- **原论文代表结果：** Table4的Attack-I：t=3攻击成功100%、t=4为78.9%；这是攻击定义下的成功率，不是水印payload BA。

- **薄弱项与适用边界：** 不能概括成所有PRC均被攻破，也不能仅凭“用密码学编码”给固定128-bit安全承诺。

- **画质：** 另给δ=8/255、12/255、16/255的移除视觉例；此处不从图片估计PSNR。

- **计算与存储开销：** 理论/实测攻击复杂度按参数变化；不与神经水印单张提取延迟同列。

- **原文定位：** §7；Table4；移除攻击段落。

### 官方资源

- 项目主页：本轮未找到
- 官方代码：本轮未找到
- HF 水印模型：本轮未找到
- 数据集／评测资源：本轮未找到
- 其他官方资源：[https://www.usenix.org/system/files/usenixsecurity26-wang-tianrui.pdf](https://www.usenix.org/system/files/usenixsecurity26-wang-tianrui.pdf)



<!-- END_PAPER_CATALOG -->

## 11. 范围与版本说明 {#scope}

本次核实日期为 2026-11-04。主体按方法机制选取代表工作，补充近期直接影响读出、鲁棒性和安全主张的研究；重要论文先读取已解析 Markdown，再对照原文或官方实现。既有解析文件保留其原版本和获取时间，不把旧正文冒充最新修订全文。本文没有运行新的模型性能复现实验，表中论文数值均明确归于原文配置。

发表信息优先正式论文集；作者在 arXiv 明确写“accepted”的，标为“作者标注接收”，不与正式论文集核验混为一谈。预印本、代码快照与论文版本不一致处单独说明。沿用此前要求，未将 Video Signature 纳入本综述主表与基线推荐。文本与结构化文献目录均可下载，方便后续增补。
