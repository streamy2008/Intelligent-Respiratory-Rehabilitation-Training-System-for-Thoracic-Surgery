import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI client server-side
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // API Routes FIRST
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", system: "胸外科智能呼吸康复训练系统 - AI Server" });
  });

  // AI Patient Rehab Guidance Endpoint
  app.post("/api/ai/rehab-advice", async (req, res) => {
    try {
      const { patientName, surgeryType, postOpDay, mip, mep, vasPain, question } = req.body;
      const prompt = `你是一位经验丰富的胸外科专科康复医师。患者姓名：${patientName || '患者'}，术式：${surgeryType || 'VATS肺叶切除术'}，围手术期阶段：${postOpDay || '术后第2天'}，最大吸气压MIP：${mip || 35}cmH2O，最大呼气压MEP：${mep || 40}cmH2O，伤口痛觉评分VAS：${vasPain || 3}/10分。
      患者问题或临床评估请求：${question || '请评估我今天的呼吸训练效果并给出防肺不张与排痰的专业指导。'}

      请提供专业、温和、鼓励性且切合胸外科围手术期临床路径的建议，包含：
      1. 训练效果分析与安全性评估（结合伤口疼痛和呼吸肌力量）；
      2. 具体的呼吸训练注意事项（如咳嗽排痰时双手或软枕轻压胸部伤口、深慢呼吸技巧）；
      3. 警示标识（若出现发热、剧烈胸痛、鲜红咯血或呼吸困难需立即联系医护）。
      请控制在 300 字以内，排版清晰易读。`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
        },
      });

      res.json({ advice: response.text });
    } catch (error: any) {
      console.error("Gemini advice error:", error);
      res.status(500).json({
        error: "AI服务暂时不可用",
        advice: "【临床医师指导】建议按照医嘱维持当前安全阻力阶梯（建议5-15cmH2O）。训练时请用双手或软枕轻压胸部手术伤口，进行深慢吸气与有效咳嗽排痰。如遇气促、剧烈胸痛或鲜红咯血，请立即暂停训练并告知护士。",
      });
    }
  });

  // AI Clinical Summary Generator Endpoint
  app.post("/api/ai/clinical-summary", async (req, res) => {
    try {
      const { patient, sessions } = req.body;
      const prompt = `请生成一份胸外科围手术期患者的《智能呼吸康复临床小结 report》。
      患者信息：
      - 姓名：${patient?.name || '张建国'}
      - 年龄：${patient?.age || 62}岁
      - 手术方式：${patient?.surgeryType || 'VATS左上肺叶切除术'}
      - 术切肺组织比例：${patient?.cutLungRatio || 20}%
      - 围手术期阶段：${patient?.postOpDay || '术后第2天'}
      - 引流管状态：${patient?.chestTubeStatus || '留置胸腔引流管(无漏气)'}
      - 最近MIP/MEP测定：${patient?.mip || 38} / ${patient?.mep || 42} cmH2O (基线预测率 ${Math.round(((patient?.mip || 38)/55)*100)}%)
      - 训练完成度：${sessions ? sessions.length : 6}次，平均痛觉VAS ${patient?.painVas || 3}/10

      请以标准胸外科电子病历（EMR）康复小结格式输出JSON，包含以下字段：
      - summaryTitle: 报告标题
      - lungRecoveryEval: 肺功能与呼吸肌肌力恢复评估
      - atelectasisRisk: 肺不张与肺部感染风险等级 (低/中/高)
      - recommendationForNextPhase: 下一阶段Auto RMT阻力处方调整建议
      - clinicalWarnings: 临床注意事项与红线预警

      返回格式必须是纯JSON对象。`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      let jsonResult;
      try {
        jsonResult = JSON.parse(response.text || '{}');
      } catch {
        jsonResult = { summaryTitle: "胸外科呼吸康复临床评估", lungRecoveryEval: response.text };
      }

      res.json({ summary: jsonResult });
    } catch (error: any) {
      console.error("Gemini summary error:", error);
      res.status(500).json({ error: "生成临床总结失败" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Thoracic Rehab System server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
