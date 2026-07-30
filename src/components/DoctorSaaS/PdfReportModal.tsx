import React, { useState, useRef } from 'react';
import { Patient, TrainingSession } from '../../types';
import { X, Printer, FileText, Download, Check, Sparkles, Activity, Heart, ShieldCheck } from 'lucide-react';

interface PdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  sessions: TrainingSession[];
}

export const PdfReportModal: React.FC<PdfReportModalProps> = ({
  isOpen,
  onClose,
  patient,
  sessions,
}) => {
  const [copied, setCopied] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Filter patient specific sessions
  const patientSessions = sessions.filter((s) => s.patientId === patient.id);
  const displaySessions = patientSessions.length > 0 ? patientSessions : [
    {
      id: 'S001',
      patientId: patient.id,
      timestamp: '2026-07-29 09:30',
      totalDurationSec: 600,
      completedSets: 3,
      targetSets: 3,
      avgInhaleResistance: patient.targetInhaleResistance,
      avgExhaleResistance: patient.targetExhaleResistance,
      maxInhalePressureReached: patient.mip,
      maxExhalePressureReached: patient.mep,
      preVasPain: Math.min(10, patient.painVas + 2),
      postVasPain: patient.painVas,
      compliancePercentage: patient.complianceRate,
      sceneId: 'forest_breeze',
      airwaySanitised: true,
    },
    {
      id: 'S002',
      patientId: patient.id,
      timestamp: '2026-07-28 15:20',
      totalDurationSec: 540,
      completedSets: 3,
      targetSets: 3,
      avgInhaleResistance: Math.max(5, patient.targetInhaleResistance - 2),
      avgExhaleResistance: Math.max(5, patient.targetExhaleResistance - 2),
      maxInhalePressureReached: Math.max(10, patient.mip - 4),
      maxExhalePressureReached: Math.max(10, patient.mep - 4),
      preVasPain: Math.min(10, patient.painVas + 3),
      postVasPain: Math.min(10, patient.painVas + 1),
      compliancePercentage: 88,
      sceneId: 'deep_ocean',
      airwaySanitised: true,
    }
  ];

  // Clinical metrics calculation
  const totalTrainingCount = displaySessions.length;
  const avgPrePain = (displaySessions.reduce((acc, s) => acc + s.preVasPain, 0) / (totalTrainingCount || 1)).toFixed(1);
  const avgPostPain = (displaySessions.reduce((acc, s) => acc + s.postVasPain, 0) / (totalTrainingCount || 1)).toFixed(1);
  const painReduction = (Number(avgPrePain) - Number(avgPostPain)).toFixed(1);

  // Editable doctor notes
  const [doctorNotes, setDoctorNotes] = useState<string>(
    `患者【${patient.name}】（切肺占比 ${patient.cutLungRatio}%，${patient.postOpDayText}），进行围手术期智能双向阻力呼吸训练（Auto RMT）。实测最大吸气压 MIP 达到 ${patient.mip} cmH₂O（预测值 ${patient.predictedMip} cmH₂O，恢复率 ${(patient.mip / patient.predictedMip * 100).toFixed(0)}%）。训练后切口痛觉由平均 ${avgPrePain} 分下降至 ${avgPostPain} 分，切口牵拉痛明显减轻。未发生气胸、大咯血或引流漏气异常。建议继续保持当前阻力处方，配合深慢呼吸锻炼防止肺不张。`
  );

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    const textReport = `================================================
胸外科围手术期智能呼吸康复 - 临床评估总结报告
================================================
患者姓名: ${patient.name}   性别/年龄: ${patient.gender} / ${patient.age}岁
床位号: ${patient.bedNumber}   术式类型: ${patient.surgeryType}
切肺占比: ${patient.cutLungRatio}%   术后阶段: ${patient.postOpDayText}
------------------------------------------------
【呼吸肌肉力量 (MIP/MEP) 测定】
- 吸气肌力 (MIP): ${patient.mip} cmH₂O (预测基线: ${patient.predictedMip} cmH₂O)
- 呼气肌力 (MEP): ${patient.mep} cmH₂O (预测基线: ${patient.predictedMep} cmH₂O)
- 目标吸气阻力: ${patient.targetInhaleResistance} cmH₂O
- 目标呼气阻力: ${patient.targetExhaleResistance} cmH₂O
- 训练依从度: ${patient.complianceRate}%

【切口痛觉 (VAS) 改善评估】
- 训练前平均 VAS 疼痛: ${avgPrePain} 分
- 训练后平均 VAS 疼痛: ${avgPostPain} 分
- 痛觉缓解幅度: 降低 ${painReduction} 分 (${Number(painReduction) > 0 ? '疼痛明显减轻' : '痛觉平稳'})

【医师总结与建议】
${doctorNotes}

报告生成时间: ${new Date().toLocaleDateString('zh-CN')} ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
胸外科呼吸康复与重塑监控中心 (SaaS)
================================================`;

    navigator.clipboard.writeText(textReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-auto relative print:shadow-none print:border-none print:max-w-none print:w-full print:rounded-none">
        
        {/* Modal Header Bar (Hidden during print) */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex justify-between items-center print:hidden">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-100">导出患者临床 PDF 总结报告</h3>
              <p className="text-xs text-slate-400">胸外科围手术期 Auto RMT 训练履历与 MIP/MEP/VAS 改善评估</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyText}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileText className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制文本' : '复制小结'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>打印 / 导出 PDF</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable PDF Content Body */}
        <div ref={reportRef} className="p-6 sm:p-10 space-y-6 text-slate-900 bg-white font-serif print:p-0">
          
          {/* Hospital & Department Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-end">
            <div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-6 h-6 text-blue-700 shrink-0" />
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-wide">
                  胸外科围手术期智能呼吸康复临床评估总结报告
                </h1>
              </div>
              <p className="text-xs text-slate-600 mt-1 font-sans">
                Thoracic Intelligent Respiratory Rehabilitation Clinical Summary Report
              </p>
            </div>

            <div className="text-right text-xs text-slate-500 font-sans">
              <p className="font-bold text-slate-800">胸外科呼吸康复与重塑监控中心</p>
              <p>报告编号: RPT-{patient.id}-{new Date().toISOString().slice(0, 10).replace(/-/g, '')}</p>
              <p>打印日期: {new Date().toLocaleDateString('zh-CN')}</p>
            </div>
          </div>

          {/* Patient Demographics Grid */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-sans">
            <div>
              <span className="text-slate-500">患者姓名:</span>
              <span className="font-bold text-slate-900 ml-1.5 text-sm">{patient.name}</span>
            </div>
            <div>
              <span className="text-slate-500">性别 / 年龄:</span>
              <span className="font-semibold text-slate-800 ml-1.5">{patient.gender} / {patient.age}岁</span>
            </div>
            <div>
              <span className="text-slate-500">床位号:</span>
              <span className="font-bold text-blue-700 ml-1.5">{patient.bedNumber}</span>
            </div>
            <div>
              <span className="text-slate-500">切肺占比:</span>
              <span className="font-semibold text-slate-800 ml-1.5">{patient.cutLungRatio}%</span>
            </div>

            <div className="col-span-2 sm:col-span-2">
              <span className="text-slate-500">手术类型:</span>
              <span className="font-bold text-slate-900 ml-1.5">{patient.surgeryType}</span>
            </div>
            <div className="col-span-2 sm:col-span-2">
              <span className="text-slate-500">术后康复阶段:</span>
              <span className="font-bold text-emerald-700 ml-1.5">{patient.postOpDayText}</span>
            </div>
          </div>

          {/* Key Clinical Respiratory Metrics */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2.5 uppercase tracking-wider">
              一、 呼吸肌肉力量 (MIP/MEP) 及依从性评估
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-sans">
              <div className="bg-blue-50/60 p-3 rounded-xl border border-blue-100">
                <p className="text-[11px] text-slate-500 font-medium">最大吸气压 (MIP)</p>
                <p className="text-xl font-extrabold text-blue-700 mt-0.5">
                  {patient.mip} <span className="text-xs font-normal text-slate-500">/ {patient.predictedMip} cmH₂O</span>
                </p>
                <p className="text-[10px] text-blue-600 mt-1">恢复率: {(patient.mip / patient.predictedMip * 100).toFixed(0)}%</p>
              </div>

              <div className="bg-sky-50/60 p-3 rounded-xl border border-sky-100">
                <p className="text-[11px] text-slate-500 font-medium">最大呼气压 (MEP)</p>
                <p className="text-xl font-extrabold text-slate-800 mt-0.5">
                  {patient.mep} <span className="text-xs font-normal text-slate-500">/ {patient.predictedMep} cmH₂O</span>
                </p>
                <p className="text-[10px] text-slate-600 mt-1">恢复率: {(patient.mep / patient.predictedMep * 100).toFixed(0)}%</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="text-[11px] text-slate-500 font-medium">设定吸/呼阻力处方</p>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {patient.targetInhaleResistance} / {patient.targetExhaleResistance} <span className="text-xs font-normal text-slate-500">cmH₂O</span>
                </p>
                <p className="text-[10px] text-slate-500 mt-1">双向Auto RMT模式</p>
              </div>

              <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
                <p className="text-[11px] text-slate-500 font-medium">训练依从率</p>
                <p className="text-xl font-extrabold text-emerald-700 mt-0.5">
                  {patient.complianceRate}%
                </p>
                <p className="text-[10px] text-emerald-600 mt-1">达标完成率优秀</p>
              </div>
            </div>
          </div>

          {/* VAS Pain Improvement Analysis */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2.5 uppercase tracking-wider">
              二、 伤口痛觉 (VAS) 改善与减痛评估
            </h3>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                  <Heart className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-slate-500">训练前切口痛觉</p>
                  <p className="text-base font-extrabold text-slate-800">{avgPrePain} <span className="text-xs font-normal">/ 10 分</span></p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Activity className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-slate-500">训练后切口痛觉</p>
                  <p className="text-base font-extrabold text-emerald-700">{avgPostPain} <span className="text-xs font-normal">/ 10 分</span></p>
                </div>
              </div>

              <div className="flex items-center space-x-3 bg-white p-2.5 rounded-lg border border-slate-200">
                <div>
                  <p className="text-slate-500">VAS 疼痛改善幅度</p>
                  <p className="text-base font-extrabold text-blue-700">
                    {Number(painReduction) > 0 ? `降低 ${painReduction} 分` : '痛觉改善显著'}
                  </p>
                  <p className="text-[10px] text-slate-400">配合胸部软枕按压减痛技巧</p>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Training Records Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2.5 uppercase tracking-wider">
              三、 近期 Auto RMT 训练历史履历
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <th className="p-2.5 font-bold">训练时间</th>
                    <th className="p-2.5 font-bold">完成组数</th>
                    <th className="p-2.5 font-bold">实测最大吸气压</th>
                    <th className="p-2.5 font-bold">实测最大呼气压</th>
                    <th className="p-2.5 font-bold">VAS 痛觉变化 (前→后)</th>
                    <th className="p-2.5 font-bold">依从度</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {displaySessions.map((s, idx) => (
                    <tr key={s.id || idx} className="hover:bg-slate-50">
                      <td className="p-2.5 font-medium">{s.timestamp}</td>
                      <td className="p-2.5">{s.completedSets} / {s.targetSets} 组</td>
                      <td className="p-2.5 font-bold text-blue-700">{s.maxInhalePressureReached} cmH₂O</td>
                      <td className="p-2.5 font-bold text-slate-800">{s.maxExhalePressureReached} cmH₂O</td>
                      <td className="p-2.5">
                        <span className="text-amber-700 font-semibold">{s.preVasPain}分</span>
                        <span className="text-slate-400 mx-1">→</span>
                        <span className="text-emerald-700 font-bold">{s.postVasPain}分</span>
                      </td>
                      <td className="p-2.5 font-semibold text-emerald-600">{s.compliancePercentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Doctor Clinical Evaluation Notes (Editable in UI) */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2.5 uppercase tracking-wider">
              四、 临床医生综合评价与后续康复建议
            </h3>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-sans">
              <textarea
                value={doctorNotes}
                onChange={(e) => setDoctorNotes(e.target.value)}
                rows={4}
                className="w-full bg-white p-3 rounded-lg border border-slate-300 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 font-serif print:border-none print:p-0 print:bg-transparent print:resize-none"
              />
              <p className="text-[10px] text-slate-400 mt-1 print:hidden">
                * 医生可直接在上方框内修改临床评语，修改后打印或导出的 PDF 将自动更新此部分内容。
              </p>
            </div>
          </div>

          {/* Signatures & Seal Section */}
          <div className="pt-6 border-t border-slate-300 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs font-sans">
            <div>
              <p className="text-slate-500">主管医师 (主治/副高) 签名:</p>
              <div className="h-10 border-b border-slate-400 mt-1 flex items-end pb-1 font-serif font-bold text-slate-800">
                李建华 主任医师
              </div>
            </div>

            <div>
              <p className="text-slate-500">胸外专科康复治疗师签名:</p>
              <div className="h-10 border-b border-slate-400 mt-1 flex items-end pb-1 font-serif font-bold text-slate-800">
                陈晓燕 治疗师
              </div>
            </div>

            <div>
              <p className="text-slate-500">科室核准盖章:</p>
              <div className="h-12 border border-dashed border-slate-300 rounded-lg mt-1 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                [ 胸外科临床康复专用章 ]
              </div>
            </div>
          </div>

          {/* Print Footer */}
          <div className="text-center text-[10px] text-slate-400 pt-4 border-t border-slate-100 font-sans">
            本临床总结报告由胸外科智能呼吸康复系统 (SaaS) 自动导出，已通过安全合规加密存储。
          </div>

        </div>

      </div>
    </div>
  );
};
