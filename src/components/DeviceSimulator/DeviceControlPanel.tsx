import React, { useState } from 'react';
import { DeviceStatus } from '../../types';
import { 
  Cpu, 
  Wifi, 
  WifiOff, 
  Battery, 
  Gauge, 
  Sliders, 
  ShieldCheck, 
  AlertOctagon, 
  Droplets, 
  Wind,
  CheckCircle2,
  VolumeX,
  Play
} from 'lucide-react';

interface DeviceControlPanelProps {
  deviceStatus: DeviceStatus;
  setDeviceStatus: React.Dispatch<React.SetStateAction<DeviceStatus>>;
}

export const DeviceControlPanel: React.FC<DeviceControlPanelProps> = ({
  deviceStatus,
  setDeviceStatus,
}) => {
  const [coughSimulating, setCoughSimulating] = useState<boolean>(false);
  const [leakSimulating, setLeakSimulating] = useState<boolean>(false);
  const [waterSimulating, setWaterSimulating] = useState<boolean>(false);

  const toggleBle = () => {
    setDeviceStatus((prev) => ({
      ...prev,
      bleConnected: !prev.bleConnected,
    }));
  };

  const handleResistanceChange = (val: number) => {
    // Calculate motor damping valve angle
    const angle = Math.min(90, Math.round((val / 200) * 90));
    setDeviceStatus((prev) => ({
      ...prev,
      curResistanceCmH2O: val,
      targetResistanceCmH2O: val,
      dampingValveAngle: angle,
    }));
  };

  const triggerCoughPulse = () => {
    setCoughSimulating(true);
    setDeviceStatus((prev) => ({
      ...prev,
      realtimePressure: 145, // Cough spike >120
    }));
    setTimeout(() => {
      setCoughSimulating(false);
      setDeviceStatus((prev) => ({ ...prev, realtimePressure: 0 }));
    }, 1200);
  };

  const triggerLeakDrop = () => {
    setLeakSimulating(true);
    setDeviceStatus((prev) => ({
      ...prev,
      realtimeFlow: 0.5,
    }));
    setTimeout(() => {
      setLeakSimulating(false);
      setDeviceStatus((prev) => ({ ...prev, realtimeFlow: 20 }));
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      
      {/* Top Device Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-lg border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center font-bold">
            <Cpu className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-white">Thoracic-RMT-IoT 智能终端仿真控制器</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-teal-500/20 text-teal-300 border border-teal-500/30">
                硬件版本 v2.4 (伺服阻力阀)
              </span>
            </div>
            <p className="text-xs text-slate-400">
              搭载微压高频采样传感器与动态数字减阻控制伺服电动机 (阻力范围: 3-200 cmH₂O)
            </p>
          </div>
        </div>

        {/* Connection Toggle & Battery */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleBle}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all ${
              deviceStatus.bleConnected
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}
          >
            {deviceStatus.bleConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            <span>{deviceStatus.bleConnected ? 'BLE 蓝牙低功耗长连接' : 'BLE 已切断'}</span>
          </button>

          <div className="bg-slate-800 px-3 py-2 rounded-xl border border-slate-700 flex items-center space-x-1.5 text-xs">
            <Battery className="w-4 h-4 text-emerald-400" />
            <span className="font-mono font-bold text-slate-200">{deviceStatus.batteryPercent}%</span>
          </div>
        </div>
      </div>

      {/* Main Hardware Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Servo Motor Dynamic Resistance Damping Valve */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-teal-600" />
              伺服电机阻力阀位置
            </span>
            <span className="font-mono font-extrabold text-teal-700 text-sm">
              {deviceStatus.dampingValveAngle}° 角度
            </span>
          </div>

          <div className="text-center py-4 bg-slate-50 rounded-2xl border border-slate-200">
            <p className="text-xs text-slate-500">当前数字加载阻力</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1 font-mono">
              {deviceStatus.curResistanceCmH2O} <span className="text-sm font-normal text-slate-500">cmH₂O</span>
            </p>
            <p className="text-[10px] text-teal-700 font-medium mt-1">
              (动态调阻可调区间: 3 ~ 200 cmH₂O)
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">物理阻力拉杆模拟 (手动调整测试)</label>
            <input
              type="range"
              min="3"
              max="200"
              value={deviceStatus.curResistanceCmH2O}
              onChange={(e) => handleResistanceChange(Number(e.target.value))}
              className="w-full accent-teal-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Card 2: High Frequency Pressure & Flow Sensors */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-teal-600" />
              高频微压与气体流量采样
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
              采样率: 200Hz
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <p className="text-[10px] text-slate-400">实时气道微压</p>
              <p className="text-xl font-mono font-extrabold text-teal-700 mt-1">
                {deviceStatus.realtimePressure} <span className="text-xs font-normal">cmH₂O</span>
              </p>
            </div>
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <p className="text-[10px] text-slate-400">气体流速</p>
              <p className="text-xl font-mono font-extrabold text-slate-800 mt-1">
                {deviceStatus.realtimeFlow} <span className="text-xs font-normal">L/min</span>
              </p>
            </div>
          </div>

          <div className="bg-teal-50 p-3 rounded-xl border border-teal-100 text-xs text-teal-800">
            <strong>传感器校验:</strong> 高精度差压芯片防冷凝水涂层保护中，漂移校准正常。
          </div>
        </div>

        {/* Card 3: Noise Injection & Smart Auto-RMT Filtering Test Workbench */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              异常波形注入与中台降噪测试
            </span>
          </div>

          <p className="text-xs text-slate-500">
            注入干扰数据以检验算法中台对咳嗽尖峰 (&gt;120cmH₂O)、气道漏气或水滴抖动的识别能力：
          </p>

          <div className="space-y-2">
            <button
              onClick={triggerCoughPulse}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                coughSimulating ? 'bg-amber-600 text-white animate-pulse' : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              <AlertOctagon className="w-4 h-4" />
              <span>{coughSimulating ? '🚨 咳嗽尖峰冲击注入中 (145 cmH₂O)...' : '模拟注入咳嗽阵发冲量 (>120 cmH₂O)'}</span>
            </button>

            <button
              onClick={triggerLeakDrop}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                leakSimulating ? 'bg-sky-600 text-white animate-pulse' : 'bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200'
              }`}
            >
              <Wind className="w-4 h-4" />
              <span>{leakSimulating ? '💨 气道微漏气流速骤降中...' : '模拟注入管道接口泄露 (流速 drop)'}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
            中台智能中值滤波与低通滤波处于活动状态 (已过滤异常 7 次)。
          </div>
        </div>

      </div>
    </div>
  );
};
