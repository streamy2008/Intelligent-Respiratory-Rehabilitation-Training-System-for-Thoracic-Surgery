import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Patient, DeviceStatus, TrainingSession, GamificationScene } from '../../types';
import { 
  Play, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  Heart, 
  Activity, 
  Wind, 
  Sparkles, 
  CheckCircle2,
  Calendar,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';
import { InfectionControlModal } from './InfectionControlModal';

interface PatientHomeProps {
  patient: Patient;
  deviceStatus: DeviceStatus;
  onStartTraining: (scene: GamificationScene, preVasPain: number) => void;
  recentSessions: TrainingSession[];
  voiceGuided: boolean;
  setVoiceGuided: (enabled: boolean) => void;
  onSanitiseComplete: () => void;
}

export const PatientHome: React.FC<PatientHomeProps> = ({
  patient,
  deviceStatus,
  onStartTraining,
  recentSessions,
  voiceGuided,
  setVoiceGuided,
  onSanitiseComplete,
}) => {
  const [selectedScene, setSelectedScene] = useState<GamificationScene>('dandelion');
  const [preVasPain, setPreVasPain] = useState<number>(patient.painVas);
  const [showSanitiseModal, setShowSanitiseModal] = useState<boolean>(false);

  const scenes: { id: GamificationScene; title: string; desc: string; icon: string; bg: string }[] = [
    {
      id: 'dandelion',
      title: '蒲公英吹放',
      desc: '长呼气推飞蒲公英，练习呼气肌持久控压',
      icon: '🌼',
      bg: 'from-teal-500 to-emerald-600',
    },
    {
      id: 'balloon',
      title: '热气球升降',
      desc: '深吸气抬升热气球进入黄金肺扩张带',
      icon: '🎈',
      bg: 'from-sky-500 to-blue-600',
    },
    {
      id: 'koi',
      title: '锦鲤潜游',
      desc: '平稳深呼吸引导金鱼沿水流通廊畅游',
      icon: '🐠',
      bg: 'from-cyan-500 to-teal-600',
    },
    {
      id: 'rhythm',
      title: '经典节律光环',
      desc: '高对比度大字图示，舒缓呼吸1:2时间比',
      icon: '⭕',
      bg: 'from-slate-700 to-slate-900',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      
      {/* Top Elder-Friendly Welcoming Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 text-slate-800 shadow-sm border border-slate-200 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <span className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1 rounded-lg text-xs font-bold">
                {patient.bedNumber} | {patient.postOpDayText}
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Auto RMT 自适应阻力
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {patient.name} 您好，开始今日专属呼吸训练
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              手术类型：<span className="text-slate-800 font-semibold">{patient.surgeryType}</span> (术切比例: {patient.cutLungRatio}%)
            </p>
          </div>

          {/* Voice Coach & Infection Control Quick Toggles */}
          <div className="flex items-center space-x-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setVoiceGuided(!voiceGuided)}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer select-none ${
                voiceGuided ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              {voiceGuided ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{voiceGuided ? '语音引导已开启' : '语音已静音'}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSanitiseModal(true)}
              className="flex items-center space-x-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-all shadow-xs cursor-pointer select-none"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>感控消毒备案</span>
            </motion.button>
          </div>
        </div>

        {/* Current Prescription Indicator Bar */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">目标吸气阻力 (MIP)</p>
            <p className="text-2xl font-extrabold text-blue-600 mt-0.5">
              {patient.targetInhaleResistance} <span className="text-xs font-normal text-slate-500">cmH₂O</span>
            </p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">目标呼气阻力 (MEP)</p>
            <p className="text-2xl font-extrabold text-slate-800 mt-0.5">
              {patient.targetExhaleResistance} <span className="text-xs font-normal text-slate-500">cmH₂O</span>
            </p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">最大吸气压基线</p>
            <p className="text-2xl font-extrabold text-slate-800 mt-0.5">
              {patient.mip} <span className="text-xs font-normal text-slate-500">/ {patient.predictedMip} cmH₂O</span>
            </p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">训练依从度</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">
              {patient.complianceRate}%
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Training Prep Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Start Training Setup */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Wind className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">1. 选择训练视觉场景 (减痛互动)</h3>
            </div>
            <span className="text-xs text-slate-500">舒缓减痛心理学设计</span>
          </div>

          {/* Gamification Scene Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scenes.map((s) => {
              const isSelected = selectedScene === s.id;
              return (
                <motion.button
                  key={s.id}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSelectedScene(s.id)}
                  className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer select-none ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{s.icon}</span>
                    {isSelected && (
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold"
                      >
                        ✓
                      </motion.span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{s.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{s.desc}</p>
                </motion.button>
              );
            })}
          </div>

          {/* Pre-Training Wound Pain VAS Self-Assessment */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" />
                2. 训练前胸部切口疼痛评分 (VAS 0-10分)
              </label>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                preVasPain <= 3 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {preVasPain} 分 ({preVasPain <= 3 ? '轻微痛觉' : preVasPain <= 6 ? '中度痛觉' : '较剧烈'})
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="10"
              value={preVasPain}
              onChange={(e) => setPreVasPain(Number(e.target.value))}
              className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />

            <div className="flex items-center space-x-2 text-xs text-slate-600 bg-blue-50/60 p-2.5 rounded-xl border border-blue-100">
              <Info className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                <strong>减痛技巧提倡:</strong> 训练时请用双手或软枕轻压胸部手术伤口，可降低50%以上的切口牵拉痛。
              </span>
            </div>
          </div>

          {/* Big Tactile Physical Start Button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onStartTraining(selectedScene, preVasPain)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-base py-4 rounded-2xl shadow-sm flex items-center justify-center space-x-3 transition-all cursor-pointer select-none active:shadow-inner border-b-2 border-blue-800"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>开始训练 ({scenes.find((s) => s.id === selectedScene)?.title})</span>
          </motion.button>
        </div>

        {/* Right Col: Device Status & Recent History */}
        <div className="space-y-6">
          
          {/* Hardware Connection Card */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-teal-600" />
                IoT 硬件端连接状态
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                deviceStatus.bleConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {deviceStatus.bleConnected ? 'BLE 已连接' : '未关联'}
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>蓝牙信号:</span>
                <span className="font-mono text-slate-800">{deviceStatus.bleSignalStrength} dBm</span>
              </div>
              <div className="flex justify-between">
                <span>阻力阀开度:</span>
                <span className="font-mono text-slate-800">{deviceStatus.dampingValveAngle}°</span>
              </div>
              <div className="flex justify-between">
                <span>防咳嗽/防漏气降噪:</span>
                <span className="text-emerald-700 font-semibold">双重智能滤波已开启</span>
              </div>
              <div className="flex justify-between">
                <span>模块卫生合格:</span>
                <span className="text-teal-700 font-semibold">今日已消毒</span>
              </div>
            </div>
          </div>

          {/* Recent Training History */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-teal-600" />
                最近训练记录
              </span>
              <span className="text-xs text-slate-400">共 {recentSessions.length} 次</span>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/70 text-xs transition-all"
                >
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>{session.mode}</span>
                    <span className="text-teal-700">{session.volumeLiters} L 通气</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px] mt-1">
                    <span>{session.timestamp}</span>
                    <span>作功 {session.totalWorkJoules} J | 评分 {session.complianceScore}分</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Infection Control Modal */}
      <InfectionControlModal
        isOpen={showSanitiseModal}
        onClose={() => setShowSanitiseModal(false)}
        deviceStatus={deviceStatus}
        onSanitiseComplete={onSanitiseComplete}
      />
    </div>
  );
};
