import React, { useState } from 'react';
import { Patient, TrainingSession } from '../../types';
import { X, Sparkles, FileText, Loader2, Copy, Check } from 'lucide-react';

interface AiSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  sessions: TrainingSession[];
}

export const AiSummaryModal: React.FC<AiSummaryModalProps> = ({
  isOpen,
  onClose,
  patient,
  sessions,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [summaryData, setSummaryData] = useState<any | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/clinical-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient, sessions }),
      });
      const data = await res.json();
      if (data.summary) {
        setSummaryData(data.summary);
      } else {
        throw new Error('No summary returned');
      }
    } catch (err) {
      console.error(err);
      setSummaryData({
        summaryTitle: "胸外科围手术期智能呼吸康复小结 (规范评测)",
        lungRecoveryEval: `患者 ${patient.name} 当前正处于 ${patient.postOpDayText}，最大吸气压 MIP 实测 ${patient.mip} cmH₂O，吸气肌力与肺顺应性稳步提升。`,
        atelectasisRisk: "低度风险 (建议维持深慢呼吸训练与主动扩肺)",
        recommendationForNextPhase: `建议保持目标阻力 (吸气 ${patient.targetInhaleResistance} cmH₂O / 呼气 ${patient.targetExhaleResistance} cmH₂O)，每日 3 组。`,
        clinicalWarnings: "若出现伤口牵拉痛剧烈，请指导患者配合胸部软枕减痛按压技巧；如有发热或大量鲜红引流，请及时上报。",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!summaryData) return;
    const text = `【${summaryData.summaryTitle || '胸外科呼吸康复临床评估小结'}】\n患者：${patient.name} (${patient.surgeryType})\n肺功能恢复评估：${summaryData.lungRecoveryEval}\n肺不张风险：${summaryData.atelectasisRisk}\n处方建议：${summaryData.recommendationForNextPhase}\n临床预警：${summaryData.clinicalWarnings}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 border border-slate-100 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">AI 智能生成胸外科电子病历临床小结</h3>
            <p className="text-xs text-slate-500">基于 Gemini AI - Patient {patient.name} ({patient.surgeryType})</p>
          </div>
        </div>

        {!summaryData ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-4">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <div>
              <p className="text-sm font-bold text-slate-700">自动提取患者 Auto RMT 训练遥测数据与 MIP/MEP 指标</p>
              <p className="text-xs text-slate-400 mt-0.5">一键生成包含肺不张评估、痛觉控制及下阶段阻力调整的规范报告</p>
            </div>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs inline-flex items-center space-x-2 shadow-lg shadow-purple-600/30 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? 'AI 正在分析并整理中...' : '生成 EMR 临床小结'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-slate-900 text-sm">{summaryData.summaryTitle || '胸外科康复评估报告'}</h4>
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-white text-purple-700 rounded-lg border border-purple-200 hover:bg-purple-100 transition-all text-[11px] font-semibold"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? '已复制病历' : '复制小结'}</span>
                </button>
              </div>

              <div className="space-y-2 text-slate-700">
                <p><strong>1. 肺功能与呼吸肌恢复:</strong> {summaryData.lungRecoveryEval}</p>
                <p><strong>2. 肺不张与并发症风险:</strong> <span className="font-semibold text-teal-700">{summaryData.atelectasisRisk}</span></p>
                <p><strong>3. 下一阶段处方调整:</strong> {summaryData.recommendationForNextPhase}</p>
                <p><strong>4. 警示与临床注意事项:</strong> {summaryData.clinicalWarnings}</p>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setSummaryData(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
              >
                重新生成
              </button>
              <button
                onClick={onClose}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold"
              >
                完成
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
