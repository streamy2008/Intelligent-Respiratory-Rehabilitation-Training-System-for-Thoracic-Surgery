import React from 'react';
import { Layers, Cpu, Zap, Activity, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const ArchitectureMapView: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center justify-center font-bold">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">《胸外科智能呼吸康复训练系统》- 整体产品架构蓝图</h2>
            <p className="text-xs text-slate-400">结合端云协同、Auto RMT自适应阻力、数字疗法与围手术期临床路径全栈流</p>
          </div>
        </div>
      </div>

      {/* Layer 1: IoT Hardware */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
          <span className="w-8 h-8 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center font-bold text-xs">
            I
          </span>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">一、 智能硬件层 (IoT 设备端)</h3>
            <p className="text-xs text-slate-500">负责精准数据采集与物理阻力干预的物理终端</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <h4 className="font-bold text-slate-800">核心动力与阻力控制</h4>
            <p className="text-slate-500 mt-1">支持 3-200 cmH₂O 动态负荷，双向吸/呼气抗阻。采用伺服电机控制阻尼阀门。</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <h4 className="font-bold text-slate-800">精密传感系统</h4>
            <p className="text-slate-500 mt-1">内置高精度微压传感器与气体流量传感器，200Hz高频采样。</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <h4 className="font-bold text-slate-800">低功耗蓝牙 (BLE)</h4>
            <p className="text-slate-500 mt-1">BLE长连接，保障手机App/平板端毫秒级实时数据传输。</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <h4 className="font-bold text-slate-800">院内感控快拆</h4>
            <p className="text-slate-500 mt-1">模块化咬嘴与气道快拆设计，支持134℃高温高压灭菌消毒。</p>
          </div>
        </div>
      </div>

      {/* Layer 2: Middleware & Auto RMT */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
          <span className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
            II
          </span>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">二、 数据与算法中台 (AI & 逻辑层)</h3>
            <p className="text-xs text-slate-500">系统的“大脑”，负责数据清洗与 Auto RMT 阻力适配</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-teal-50/60 p-3.5 rounded-2xl border border-teal-100">
            <h4 className="font-bold text-teal-900">数据清洗与降噪 engine</h4>
            <p className="text-teal-700 mt-1">智能滤除因患者咳嗽冲量 (&gt;120cmH₂O)、气道漏气或管道冷凝水引发的异常尖峰。</p>
          </div>
          <div className="bg-teal-50/60 p-3.5 rounded-2xl border border-teal-100">
            <h4 className="font-bold text-teal-900">Auto RMT 自适应算法</h4>
            <p className="text-teal-700 mt-1">结合数字画像（年龄、术式、切肺比例）与实测 MIP/MEP，实时动态微调阻力曲线。</p>
          </div>
          <div className="bg-teal-50/60 p-3.5 rounded-2xl border border-teal-100">
            <h4 className="font-bold text-teal-900">康复量表映射</h4>
            <p className="text-teal-700 mt-1">将物理监测数据（通气量、做功焦耳数）转化为医生易读的肺功能恢复指标。</p>
          </div>
        </div>
      </div>

      {/* Layer 3: Touchpoints (Patient App & Doctor SaaS) */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
          <span className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold text-xs">
            III
          </span>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">三、 业务交互层 (用户触点)</h3>
            <p className="text-xs text-slate-500">双端架构 - 患者端数字疗法与医生端 SaaS 工作台</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">📱 患者端 App (适老化与减痛数字疗法)</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>高对比度大字适老化设计，全程语音教练提示。</li>
              <li>视觉减痛心理学：蒲公英吹放、热气球航行、锦鲤潜游互动。</li>
              <li>训练前/后 VAS 痛觉重测与双手按压切口指导。</li>
            </ul>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">👨‍⚕️ 医生端 / SaaS 远程监控平台</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>病房及门诊患者 MIP/MEP 实际测定与恢复曲线追踪。</li>
              <li>训练依从性打卡统计与漏气/张力气胸风险预警。</li>
              <li>Gemini AI 一键生成规范电子病历小结（EMR Report）。</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Layer 4: Clinical Pathways */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
          <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
            IV
          </span>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">四、 临床医学路径层 (业务规则)</h3>
            <p className="text-xs text-slate-500">涵盖术前准备期、术后急性带管期及出院居家期全病程管理</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="font-bold text-slate-800">术前5-7天储备期</span>
            <p className="text-slate-500 mt-1">提升肺活量储备与吸气肌肌力 (50-60% MIP)。</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="font-bold text-slate-800">术后1-3天急性期</span>
            <p className="text-slate-500 mt-1">带引流管防肺不张，深呼吸排痰与伤口切口按压镇痛 (5-18cmH₂O)。</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="font-bold text-slate-800">出院2周-3个月</span>
            <p className="text-slate-500 mt-1">心肺耐力长期重建，阶梯增负 (40-60% MIP)。</p>
          </div>
        </div>
      </div>

    </div>
  );
};
