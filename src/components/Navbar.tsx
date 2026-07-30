import React from 'react';
import { motion } from 'motion/react';
import { SystemTab, DeviceStatus, Patient } from '../types';
import { 
  Activity, 
  Stethoscope, 
  Cpu, 
  ShieldAlert, 
  Bot, 
  Layers, 
  Wifi, 
  WifiOff, 
  AlertTriangle,
  HeartPulse
} from 'lucide-react';

interface NavbarProps {
  activeTab: SystemTab;
  setActiveTab: (tab: SystemTab) => void;
  deviceStatus: DeviceStatus;
  activePatient: Patient;
  onEmergencyStop: () => void;
  emergencyStopped: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  deviceStatus,
  activePatient,
  onEmergencyStop,
  emergencyStopped,
}) => {
  const tabs: { id: SystemTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'patient_app',
      label: '患者端 App (数字疗法)',
      icon: <Activity className="w-4 h-4" />,
    },
    {
      id: 'doctor_saas',
      label: '医生端 / SaaS 后台',
      icon: <Stethoscope className="w-4 h-4" />,
      badge: '3人监控中',
    },
    {
      id: 'device_simulator',
      label: 'IoT 智能硬件端',
      icon: <Cpu className="w-4 h-4" />,
      badge: `${deviceStatus.curResistanceCmH2O} cmH₂O`,
    },
    {
      id: 'clinical_pathways',
      label: '临床路径与安全防御',
      icon: <ShieldAlert className="w-4 h-4" />,
    },
    {
      id: 'ai_assistant',
      label: 'AI 临床康复助手',
      icon: <Bot className="w-4 h-4" />,
    },
    {
      id: 'architecture_map',
      label: '系统全景蓝图',
      icon: <Layers className="w-4 h-4" />,
    },
  ];

  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & System Title */}
          <div className="flex items-center space-x-3.5 cursor-pointer" onClick={() => setActiveTab('patient_app')}>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs shrink-0"
            >
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </motion.div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-lg text-slate-800 tracking-tight">胸外科智能呼吸康复训练系统</h1>
                <span className="px-2 py-0.5 text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-100 rounded-md">
                  v3.2 围手术期版
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Intelligent Respiratory Rehab Platform</p>
            </div>
          </div>

          {/* Right Status Controls & Emergency Stop */}
          <div className="flex items-center space-x-4">
            {/* Active Patient Indicator */}
            <div className="hidden lg:flex items-center space-x-2 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs">
              <span className="text-slate-400 font-medium">当前患者:</span>
              <span className="font-bold text-slate-800">{activePatient.name} ({activePatient.age}岁)</span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-600 font-medium">{activePatient.surgeryType}</span>
              <span className="bg-blue-50 text-blue-600 font-medium px-2 py-0.5 rounded text-[10px]">
                {activePatient.postOpDayText}
              </span>
            </div>

            {/* BLE Status Indicator */}
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              deviceStatus.bleConnected 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              {deviceStatus.bleConnected ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(34,197,94,0.6)] animate-pulse"></div>
                  <span className="font-bold">设备已连接 ({deviceStatus.batteryPercent}%)</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-rose-500" />
                  <span>设备断开</span>
                </>
              )}
            </div>

            {/* Emergency Stop Toggle - Tactile Physical Button Styling */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              onClick={onEmergencyStop}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer select-none active:shadow-inner ${
                emergencyStopped
                  ? 'bg-rose-600 text-white ring-2 ring-rose-400 shadow-rose-600/30 animate-pulse'
                  : 'bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{emergencyStopped ? '🚨 已急停 (释放阻力)' : '急停防压'}</span>
            </motion.button>
          </div>
        </div>

        {/* Navigation Tabs Bar with Smooth Motion Indicators */}
        <nav className="flex space-x-1.5 overflow-x-auto pb-2.5 pt-1 border-t border-slate-100 no-scrollbar relative">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                whileTap={{ scale: 0.96 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer select-none ${
                  isActive
                    ? 'text-white font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-medium'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabPill"
                    className="absolute inset-0 bg-blue-600 rounded-xl shadow-xs"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center space-x-2">
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className={`ml-1 px-1.5 py-0.2 text-[10px] rounded-md font-sans transition-colors ${
                      isActive ? 'bg-blue-700/80 text-blue-100' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </span>
              </motion.button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
