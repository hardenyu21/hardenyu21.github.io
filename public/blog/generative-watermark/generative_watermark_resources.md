# 生成模型水印 · 文献与官方资源

核实日期：2026-11-04。空项表示本轮未找到，不表示明确未公开。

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
