import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Patient, DeviceStatus, GamificationScene, TrainingSession } from '../../types';
import { processSensorNoise } from '../../utils/autoRmtAlgorithm';
import { respiratoryAudio } from '../../utils/audioGuidance';
import { DandelionGameCanvas } from './DandelionGameCanvas';
import { BalloonGameCanvas } from './BalloonGameCanvas';
import { KoiGameCanvas } from './KoiGameCanvas';
import { 
  Square, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  CheckCircle, 
  AlertCircle, 
  ShieldCheck, 
  Activity,
  Heart,
  Sparkles
} from 'lucide-react';

interface TrainingSessionActiveProps {
  patient: Patient;
  deviceStatus: DeviceStatus;
  gamificationScene: GamificationScene;
  preVasPain: number;
  voiceGuided: boolean;
  onFinishTraining: (session: TrainingSession) => void;
  onCancelTraining: () => void;
}

export const TrainingSessionActive: React.FC<TrainingSessionActiveProps> = ({
  patient,
  deviceStatus,
  gamificationScene,
  preVasPain,
  voiceGuided,
  onFinishTraining,
  onCancelTraining,
}) => {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [timerSec, setTimerSec] = useState<number>(3);
  const [currentSet, setCurrentSet] = useState<number>(1);
  const totalSets = 3;
  const [currentRep, setCurrentRep] = useState<number>(1);
  const repsPerSet = 5;

  const [rawPressure, setRawPressure] = useState<number>(0);
  const [filteredPressure, setFilteredPressure] = useState<number>(0);
  const [flowRate, setFlowRate] = useState<number>(0);
  const [accumulatedVolume, setAccumulatedVolume] = useState<number>(0.0);
  const [accumulatedWork, setAccumulatedWork] = useState<number>(0.0);

  const [filterLog, setFilterLog] = useState<string | null>(null);
  const [postVasPain, setPostVasPain] = useState<number>(Math.max(0, preVasPain - 1));
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const prevPressureRef = useRef<number>(0);

  // Respiratory Rhythm Cycle: Inhale (3s) -> Hold (2s) -> Exhale (6s) -> Rest (2s)
  useEffect(() => {
    if (isCompleted) return;

    const interval = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          // Advance Phase
          if (phase === 'inhale') {
            setPhase('hold');
            if (voiceGuided) respiratoryAudio.playHoldSound();
            return 2;
          } else if (phase === 'hold') {
            setPhase('exhale');
            if (voiceGuided) respiratoryAudio.playExhaleSound();
            return 6;
          } else if (phase === 'exhale') {
            setPhase('rest');
            return 2;
          } else {
            // End of Repetition
            if (currentRep < repsPerSet) {
              setCurrentRep((r) => r + 1);
            } else if (currentSet < totalSets) {
              setCurrentSet((s) => s + 1);
              setCurrentRep(1);
            } else {
              // Session Complete!
              setIsCompleted(true);
              if (voiceGuided) respiratoryAudio.playCompletionChime();
              return 0;
            }
            setPhase('inhale');
            if (voiceGuided) respiratoryAudio.playInhaleSound();
            return 3;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, currentRep, currentSet, isCompleted, voiceGuided]);

  // Realtime Pressure & Flow Simulator
  useEffect(() => {
    if (isCompleted) return;

    const tick = setInterval(() => {
      let simRawPressure = 0;
      let simFlow = 0;

      const targetInhale = patient.targetInhaleResistance;
      const targetExhale = patient.targetExhaleResistance;

      if (phase === 'inhale') {
        simRawPressure = Math.min(targetInhale + 4, (3 - timerSec) * 5 + Math.random() * 3);
        simFlow = 25 + Math.random() * 10;
      } else if (phase === 'hold') {
        simRawPressure = targetInhale * 0.9 + Math.random() * 2;
        simFlow = 5 + Math.random() * 3;
      } else if (phase === 'exhale') {
        simRawPressure = Math.min(targetExhale + 3, (6 - timerSec) * 3 + Math.random() * 2);
        simFlow = 35 + Math.random() * 12;
      } else {
        simRawPressure = 0;
        simFlow = 0;
      }

      // Randomly inject a cough spike simulation to demonstrate Auto RMT filtering
      if (Math.random() < 0.03 && phase === 'exhale') {
        simRawPressure = 135; // Cough spike
      }

      const noiseResult = processSensorNoise(
        simRawPressure,
        simFlow,
        prevPressureRef.current,
        {
          filterCough: deviceStatus.noiseFilterCough,
          filterLeak: deviceStatus.noiseFilterLeak,
          filterWater: deviceStatus.noiseFilterWaterDroplets,
        }
      );

      prevPressureRef.current = noiseResult.filteredPressure;
      setRawPressure(simRawPressure);
      setFilteredPressure(noiseResult.filteredPressure);
      setFlowRate(noiseResult.filteredFlow);

      if (noiseResult.warningNote) {
        setFilterLog(noiseResult.warningNote);
        setTimeout(() => setFilterLog(null), 3000);
      }

      // Accumulate Volume & Work
      setAccumulatedVolume((prev) => Math.round((prev + (noiseResult.filteredFlow / 60) * 0.2) * 10) / 10);
      setAccumulatedWork((prev) => Math.round((prev + Math.abs(noiseResult.filteredPressure) * 0.2) * 10) / 10);
    }, 200);

    return () => clearInterval(tick);
  }, [phase, timerSec, patient, deviceStatus, isCompleted]);

  const handleCompleteAndSave = () => {
    const session: TrainingSession = {
      id: `S-${Date.now().toString().slice(-4)}`,
      patientId: patient.id,
      patientName: patient.name,
      timestamp: new Date().toLocaleString('zh-CN', { hour12: false }),
      mode: `${patient.postOpDayText} 呼吸肌训练`,
      targetInhaleRes: patient.targetInhaleResistance,
      targetExhaleRes: patient.targetExhaleResistance,
      durationSec: 300,
      completedSets: totalSets,
      totalSets: totalSets,
      volumeLiters: accumulatedVolume,
      totalWorkJoules: accumulatedWork,
      peakInhalePressure: patient.mip,
      peakExhalePressure: patient.mep,
      prePainVas: preVasPain,
      postPainVas: postVasPain,
      coughSpikeFiltered: 3,
      leakDropFiltered: 1,
      complianceScore: 96,
      gamificationScene,
    };

    onFinishTraining(session);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top Session Progress Bar */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                正在训练 ({currentSet}/{totalSets} 组 | 第 {currentRep}/{repsPerSet} 次)
              </span>
              <span className="text-xs text-slate-500 font-medium">Auto RMT 阻力加载中</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 mt-1">
              胸外科围手术期呼吸肌肉锻炼
            </h2>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            onClick={onCancelTraining}
            className="flex items-center space-x-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer select-none border border-slate-200 shadow-2xs active:shadow-inner"
          >
            <Square className="w-3.5 h-3.5" />
            <span>结束并返回</span>
          </motion.button>
        </div>

        {/* Respiratory Phase Indicator & Timer with Smooth Soothing Transitions */}
        <div className="grid grid-cols-4 gap-2 relative">
          <motion.div 
            animate={{ 
              scale: phase === 'inhale' ? 1.03 : 1,
              borderColor: phase === 'inhale' ? 'rgba(37, 99, 235, 0.4)' : 'rgba(226, 232, 240, 1)'
            }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className={`p-3 rounded-2xl text-center border transition-all ${
              phase === 'inhale' ? 'bg-blue-600 text-white font-extrabold shadow-sm' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            <p className="text-[10px] uppercase font-bold tracking-wider">第一阶段</p>
            <p className="text-base sm:text-lg">深慢吸气</p>
            {phase === 'inhale' && (
              <motion.p 
                key={`inhale-${timerSec}`}
                initial={{ scale: 1.15, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-xl font-mono"
              >
                {timerSec}s
              </motion.p>
            )}
          </motion.div>

          <motion.div 
            animate={{ 
              scale: phase === 'hold' ? 1.03 : 1,
              borderColor: phase === 'hold' ? 'rgba(79, 70, 229, 0.4)' : 'rgba(226, 232, 240, 1)'
            }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className={`p-3 rounded-2xl text-center border transition-all ${
              phase === 'hold' ? 'bg-indigo-600 text-white font-extrabold shadow-sm' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            <p className="text-[10px] uppercase font-bold tracking-wider">第二阶段</p>
            <p className="text-base sm:text-lg">屏气屏息</p>
            {phase === 'hold' && (
              <motion.p 
                key={`hold-${timerSec}`}
                initial={{ scale: 1.15, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-xl font-mono"
              >
                {timerSec}s
              </motion.p>
            )}
          </motion.div>

          <motion.div 
            animate={{ 
              scale: phase === 'exhale' ? 1.03 : 1,
              borderColor: phase === 'exhale' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(226, 232, 240, 1)'
            }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className={`p-3 rounded-2xl text-center border transition-all ${
              phase === 'exhale' ? 'bg-emerald-600 text-white font-extrabold shadow-sm' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            <p className="text-[10px] uppercase font-bold tracking-wider">第三阶段</p>
            <p className="text-base sm:text-lg">持久呼气</p>
            {phase === 'exhale' && (
              <motion.p 
                key={`exhale-${timerSec}`}
                initial={{ scale: 1.15, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-xl font-mono"
              >
                {timerSec}s
              </motion.p>
            )}
          </motion.div>

          <motion.div 
            animate={{ 
              scale: phase === 'rest' ? 1.03 : 1,
              borderColor: phase === 'rest' ? 'rgba(30, 41, 59, 0.4)' : 'rgba(226, 232, 240, 1)'
            }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className={`p-3 rounded-2xl text-center border transition-all ${
              phase === 'rest' ? 'bg-slate-800 text-white font-extrabold shadow-sm' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}
          >
            <p className="text-[10px] uppercase font-bold tracking-wider">第四阶段</p>
            <p className="text-base sm:text-lg">放松调息</p>
            {phase === 'rest' && (
              <motion.p 
                key={`rest-${timerSec}`}
                initial={{ scale: 1.15, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-xl font-mono"
              >
                {timerSec}s
              </motion.p>
            )}
          </motion.div>
        </div>

        {/* Anxiety-Soothing Calm Breathing Rhythm Bar */}
        <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-200/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <motion.div 
              animate={{ 
                scale: phase === 'inhale' ? [1, 1.25, 1.2] : phase === 'hold' ? [1.2, 1.22, 1.2] : phase === 'exhale' ? [1.2, 0.85, 0.9] : [0.9, 1, 1],
                opacity: [0.7, 1, 0.8]
              }}
              transition={{ duration: phase === 'inhale' ? 3 : phase === 'exhale' ? 6 : 2, ease: 'easeInOut', repeat: Infinity }}
              className={`w-3.5 h-3.5 rounded-full ${
                phase === 'inhale' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]' :
                phase === 'hold' ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]' :
                phase === 'exhale' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' :
                'bg-slate-400'
              }`}
            />
            <span className="text-xs font-semibold text-slate-700">
              舒缓呼吸节奏引导: {
                phase === 'inhale' ? '缓缓吸气，扩张胸廓 (3秒)' :
                phase === 'hold' ? '保持屏息，稳定气体Exchange (2秒)' :
                phase === 'exhale' ? '匀速平稳吐气，舒缓疼痛 (6秒)' :
                '放松全身，准备下一组 (2秒)'
              }
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">平滑物理阻力调控</span>
        </div>
      </div>

      {/* Main Interactive Game Display */}
      {!isCompleted ? (
        <div className="space-y-4">
          
          {/* Canvas Game Scene */}
          {gamificationScene === 'dandelion' && (
            <DandelionGameCanvas
              realtimePressure={filteredPressure}
              phase={phase}
              targetPressure={phase === 'inhale' ? patient.targetInhaleResistance : patient.targetExhaleResistance}
            />
          )}

          {gamificationScene === 'balloon' && (
            <BalloonGameCanvas
              realtimePressure={filteredPressure}
              phase={phase}
              targetPressure={patient.targetInhaleResistance}
            />
          )}

          {gamificationScene === 'koi' && (
            <KoiGameCanvas
              realtimePressure={filteredPressure}
              phase={phase}
              targetPressure={patient.targetExhaleResistance}
            />
          )}

          {gamificationScene === 'rhythm' && (
            <div className="bg-slate-900 text-white rounded-2xl p-12 text-center space-y-4 border border-slate-800">
              <div className={`w-32 h-32 rounded-full mx-auto flex items-center justify-center border-4 transition-all ${
                phase === 'inhale' ? 'border-teal-400 scale-125 bg-teal-500/20' : phase === 'exhale' ? 'border-emerald-400 scale-90 bg-emerald-500/20' : 'border-slate-600 scale-100'
              }`}>
                <span className="text-3xl font-extrabold">{filteredPressure} <span className="text-xs">cmH₂O</span></span>
              </div>
              <p className="text-lg font-bold text-teal-300">
                {phase === 'inhale' ? '扩张肺泡... 深吸气' : phase === 'exhale' ? '匀速平稳呼气' : '放松准备'}
              </p>
            </div>
          )}

          {/* Real-time Telemetry & Auto-RMT Filtering Alert Banner */}
          {filterLog && (
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-800 p-3 rounded-2xl text-xs font-semibold flex items-center justify-between animate-fade-in">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                {filterLog}
              </span>
              <span className="text-[10px] text-amber-700 bg-amber-200/60 px-2 py-0.5 rounded">
                Auto-RMT 中台已介入
              </span>
            </div>
          )}

          {/* Telemetry Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div>
              <p className="text-[11px] text-slate-500">滤波后压强</p>
              <p className="text-lg font-mono font-bold text-teal-700">{filteredPressure} cmH₂O</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">瞬时气体流速</p>
              <p className="text-lg font-mono font-bold text-slate-800">{flowRate} L/min</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">累计通气总量</p>
              <p className="text-lg font-mono font-bold text-slate-800">{accumulatedVolume} L</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">做功焦耳数</p>
              <p className="text-lg font-mono font-bold text-slate-800">{accumulatedWork} J</p>
            </div>
          </div>

        </div>
      ) : (
        
        /* Session Complete Card with Smooth Soothing Transition */
        <motion.div 
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-200 text-center space-y-6"
        >
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 400, damping: 20 }}
            className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center font-bold shadow-xs"
          >
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </motion.div>

          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">恭喜！今日呼吸康复训练顺利完成</h3>
            <p className="text-xs text-slate-500 mt-1">
              您已成功完成了 {totalSets} 组共 {totalSets * repsPerSet} 次深呼吸训练，通气总量达 {accumulatedVolume}L
            </p>
          </div>

          {/* Post VAS Pain Re-assessment */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left space-y-3 max-w-md mx-auto">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" />
                训练后切口痛觉重测 (VAS 0-10)
              </label>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
                {postVasPain} 分
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="10"
              value={postVasPain}
              onChange={(e) => setPostVasPain(Number(e.target.value))}
              className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">
              前侧测定: {preVasPain}分 → 当前重测: {postVasPain}分 (
              {postVasPain <= preVasPain ? '痛觉已得到舒缓控制' : '请保持轻压切口'})
            </p>
          </div>

          {/* Tactile Action Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCompleteAndSave}
            className="w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl shadow-xs border-b-2 border-blue-800 cursor-pointer select-none active:shadow-inner transition-all"
          >
            保存并同步至医生SaaS后台
          </motion.button>
        </motion.div>
      )}

    </div>
  );
};
