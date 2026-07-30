import React, { useState } from 'react';
import { Patient, TrainingSession, SafetyAlert } from '../../types';
import { 
  Users, 
  Stethoscope, 
  AlertTriangle, 
  Edit3, 
  Sparkles, 
  Search, 
  Plus, 
  Activity, 
  CheckCircle2, 
  Check,
  Zap,
  TrendingUp,
  FileCheck,
  Printer
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { PrescriptionEditorModal } from './PrescriptionEditorModal';
import { AiSummaryModal } from './AiSummaryModal';
import { PdfReportModal } from './PdfReportModal';

interface DoctorDashboardProps {
  patients: Patient[];
  sessions: TrainingSession[];
  alerts: SafetyAlert[];
  onUpdatePatient: (patient: Patient) => void;
  activePatient: Patient;
  setActivePatient: (patient: Patient) => void;
  onResolveAlert: (alertId: string) => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  patients,
  sessions,
  alerts,
  onUpdatePatient,
  activePatient,
  setActivePatient,
  onResolveAlert,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPhase, setSelectedPhase] = useState<string>('all');
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [summaryPatient, setSummaryPatient] = useState<Patient | null>(null);
  const [reportPatient, setReportPatient] = useState<Patient | null>(null);

  const filteredPatients = patients.filter((p) => {
    const matchesSearch = p.name.includes(searchQuery) || p.bedNumber.includes(searchQuery) || p.surgeryType.includes(searchQuery);
    const matchesPhase = selectedPhase === 'all' || p.clinicalPhase === selectedPhase;
    return matchesSearch && matchesPhase;
  });

  // Mock trend data for chart
  const trendData = [
    { day: '术前3天', mip: 50, mep: 55, target: 40 },
    { day: '术前1天', mip: 52, mep: 58, target: 40 },
    { day: '术后第1天', mip: 22, mep: 26, target: 10 },
    { day: '术后第2天', mip: 38, mep: 42, target: 12 },
    { day: '术后第3天', mip: 44, mep: 48, target: 18 },
    { day: '术后第5天', mip: 50, mep: 54, target: 25 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      
      {/* Top SaaS Header */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-teal-100 text-teal-700">
              <Stethoscope className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">
              胸外科围手术期呼吸康复 SaaS 监控中心
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            远程实时遥测患者 MIP/MEP 吸呼气肌肉力量、肺活量及依从性预警
          </p>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-200 text-center">
            <p className="text-slate-400">在管患者</p>
            <p className="font-extrabold text-slate-900 text-base">{patients.length} 人</p>
          </div>
          <div className="bg-amber-50 px-3.5 py-2 rounded-2xl border border-amber-200 text-center">
            <p className="text-amber-700 font-medium">红线预警</p>
            <p className="font-extrabold text-amber-800 text-base">
              {alerts.filter((a) => !a.resolved).length} 条
            </p>
          </div>
          <div className="bg-emerald-50 px-3.5 py-2 rounded-2xl border border-emerald-200 text-center">
            <p className="text-emerald-700 font-medium">达标率</p>
            <p className="font-extrabold text-emerald-800 text-base">92.4%</p>
          </div>
        </div>
      </div>

      {/* Safety Alert Warning Banner */}
      {alerts.some((a) => !a.resolved) && (
        <div className="space-y-2">
          {alerts.filter((a) => !a.resolved).map((alert) => (
            <div
              key={alert.id}
              className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs"
            >
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-rose-900">{alert.patientName}</span>
                    <span className="px-2 py-0.5 rounded bg-rose-200 text-rose-800 text-[10px] font-mono">
                      {alert.code}
                    </span>
                    <span className="text-rose-500 text-[10px]">{alert.triggeredAt}</span>
                  </div>
                  <p className="text-rose-700 mt-0.5">{alert.message}</p>
                  <p className="text-slate-600 mt-1 font-medium">建议处理: {alert.actionSuggested}</p>
                </div>
              </div>

              <button
                onClick={() => onResolveAlert(alert.id)}
                className="px-3.5 py-1.5 bg-white hover:bg-rose-100 text-rose-700 rounded-xl font-bold border border-rose-200 shrink-0 flex items-center gap-1 shadow-sm"
              >
                <Check className="w-3.5 h-3.5" />
                <span>标记已处置</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Patient Search & Filter Controls */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="搜索患者姓名 / 床号 / 术式..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 pl-9 pr-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div className="flex space-x-2 w-full sm:w-auto overflow-x-auto">
            {['all', 'preop', 'acute_postop', 'home_recovery'].map((phaseKey) => (
              <button
                key={phaseKey}
                onClick={() => setSelectedPhase(phaseKey)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedPhase === phaseKey
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {phaseKey === 'all' && '全部阶段'}
                {phaseKey === 'preop' && '术前准备期'}
                {phaseKey === 'acute_postop' && '术后急性期'}
                {phaseKey === 'home_recovery' && '出院居家期'}
              </button>
            ))}
          </div>

        </div>

        {/* Patient Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredPatients.map((p) => {
            const isSelected = activePatient.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setActivePatient(p)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-500 shadow-sm ring-2 ring-blue-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                      {p.bedNumber}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base mt-1">{p.name} ({p.age}岁/{p.gender})</h3>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    p.clinicalPhase === 'acute_postop' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {p.postOpDayText}
                  </span>
                </div>

                <p className="text-xs text-slate-600 truncate">{p.surgeryType}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">切肺占比: {p.cutLungRatio}%</p>

                {/* MIP/MEP Metrics */}
                <div className="mt-3 pt-3 border-t border-slate-200/60 grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="bg-slate-50 p-1.5 rounded-lg">
                    <span className="text-[10px] text-slate-400">实测 MIP</span>
                    <p className="font-mono font-bold text-slate-800">{p.mip} <span className="text-[9px] font-normal">cmH₂O</span></p>
                  </div>
                  <div className="bg-slate-50 p-1.5 rounded-lg">
                    <span className="text-[10px] text-slate-400">实测 MEP</span>
                    <p className="font-mono font-bold text-slate-800">{p.mep} <span className="text-[9px] font-normal">cmH₂O</span></p>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="mt-3 flex space-x-1 pt-2 border-t border-slate-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingPatient(p);
                    }}
                    className="flex-1 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>改处方</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSummaryPatient(p);
                    }}
                    className="flex-1 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>小结</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setReportPatient(p);
                    }}
                    className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Printer className="w-3 h-3" />
                    <span>PDF报告</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Patient MIP/MEP Recovery Trend & Telemetry */}
      {activePatient && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-extrabold text-teal-700 bg-teal-100 px-2.5 py-1 rounded-lg">
                  {activePatient.bedNumber}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {activePatient.name} 围手术期呼吸肌肉力量 (MIP/MEP) 恢复轨迹
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                配合 Auto RMT 自适应阻力算法的 MIP/MEP 实际测定值趋势对比 (预测基线: {activePatient.predictedMip} cmH₂O)
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSummaryPatient(activePatient)}
                className="bg-purple-600 hover:bg-purple-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>智能小结</span>
              </button>

              <button
                onClick={() => setReportPatient(activePatient)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>导出 PDF 总结报告</span>
              </button>
            </div>
          </div>

          {/* Recharts Area Chart */}
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="mipGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="mepGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38904a" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#38904a" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis unit=" cmH₂O" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="mip" name="实测吸气压 (MIP)" stroke="#0d9488" fillOpacity={1} fill="url(#mipGrad)" />
                <Area type="monotone" dataKey="mep" name="实测呼气压 (MEP)" stroke="#38904a" fillOpacity={1} fill="url(#mepGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Prescription Editor Modal */}
      {editingPatient && (
        <PrescriptionEditorModal
          isOpen={!!editingPatient}
          onClose={() => setEditingPatient(null)}
          patient={editingPatient}
          onSavePrescription={(updated) => {
            onUpdatePatient(updated);
            setEditingPatient(null);
          }}
        />
      )}

      {/* AI Summary Modal */}
      {summaryPatient && (
        <AiSummaryModal
          isOpen={!!summaryPatient}
          onClose={() => setSummaryPatient(null)}
          patient={summaryPatient}
          sessions={sessions}
        />
      )}

      {/* PDF Report Modal */}
      {reportPatient && (
        <PdfReportModal
          isOpen={!!reportPatient}
          onClose={() => setReportPatient(null)}
          patient={reportPatient}
          sessions={sessions}
        />
      )}

    </div>
  );
};
