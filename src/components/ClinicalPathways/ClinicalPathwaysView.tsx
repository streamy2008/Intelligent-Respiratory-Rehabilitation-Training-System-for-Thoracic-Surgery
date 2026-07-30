import React from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle, Flame, HeartPulse, Stethoscope, Layers } from 'lucide-react';

export const ClinicalPathwaysView: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">胸外科专科临床医学路径与安全防御机制</h2>
            <p className="text-xs text-slate-400">遵照中华医学会胸心血管外科学分会围手术期气道管理专家共识</p>
          </div>
        </div>
      </div>

      {/* 3 Clinical Phase Pathway Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Phase 1: Pre-Op Preparation */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs">
              1
            </span>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">术前准备期 (术前5-7天)</h3>
              <p className="text-[11px] text-teal-700 font-medium">储备期强化锻炼</p>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p><strong>核心目标:</strong> 提升肺活量储备、增强吸气肌力量，降低术后肺不张风险。</p>
            <p><strong>Auto RMT 阻力阶梯:</strong> 50% - 60% MIP/MEP 负荷 (通常 30 ~ 60 cmH₂O)。</p>
            <p><strong>训练模式:</strong> 吸气肌专项强力扩张与缩唇长呼气。</p>
          </div>

          <div className="bg-teal-50 p-3 rounded-xl border border-teal-100 text-[11px] text-teal-800">
            <strong>医学预期的临床收益:</strong> 术前 MIP 提升 15% 以上者，术后肺部并发症发生率下降 42%。
          </div>
        </div>

        {/* Phase 2: Acute Post-Op Phase (Chest Tube) */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4 ring-2 ring-amber-500/30">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
              2
            </span>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">术后急性期 (术后第1-3天)</h3>
              <p className="text-[11px] text-amber-700 font-medium">带胸腔闭式引流管保护期</p>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p><strong>核心目标:</strong> 防肺不张、促深呼吸排痰、控制伤口切口拉扯痛。</p>
            <p><strong>Auto RMT 阻力阶梯:</strong> 温和保护性低阻 5 ~ 18 cmH₂O (上限 20 cmH₂O)。</p>
            <p><strong>关键配合动作:</strong> 患者双手或软枕按压胸部切口，有效咳嗽排痰。</p>
          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-900">
            <strong>特殊感控注意:</strong> 密切监测胸腔闭式引流管气泡漏气，漏气 Grade &gt;3 级即自动限制阻力。
          </div>
        </div>

        {/* Phase 3: Home Recovery Phase */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
              3
            </span>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">出院居家期 (术后2周-3个月)</h3>
              <p className="text-[11px] text-emerald-700 font-medium">心肺耐力长期重建</p>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p><strong>核心目标:</strong> 重建日常活动能力、恢复通气功能与呼吸耐力。</p>
            <p><strong>Auto RMT 阻力阶梯:</strong> 递进负荷 40% - 60% MIP (50 ~ 150 cmH₂O)。</p>
            <p><strong>远程SaaS打卡:</strong> 配合打卡依从性及每日通气量追踪。</p>
          </div>

          <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-[11px] text-emerald-800">
            <strong>长期预后:</strong> 坚持 8 周居家 RMT 训练可使 6 分钟步行距离 (6MWD) 提升 48 米。
          </div>
        </div>

      </div>

      {/* Safety Redlines & Contraindications Matrix */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
          <AlertTriangle className="w-5 h-5 text-rose-600" />
          <h3 className="text-lg font-bold text-slate-900">绝对禁忌症与红线急停阈值矩阵</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 space-y-2">
            <h4 className="font-bold text-rose-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              绝对禁忌症 (严禁开启抗阻训练)
            </h4>
            <ul className="list-disc list-inside space-y-1 text-rose-800">
              <li>未经引流处理的张力性气胸、大胸腔积液</li>
              <li>活动性大咯血 (鲜红血痰或一次性咯血 &gt; 50ml)</li>
              <li>不稳定心血管状态 / 近期新发心肌梗死、严重心律失常</li>
              <li>严重胸壁软化、多发肋骨骨折不稳定</li>
              <li>鼓膜穿孔或近期耳部及眼科术后高压禁忌</li>
            </ul>
          </div>

          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-2">
            <h4 className="font-bold text-amber-900 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-600" />
              触发系统自动急停 (E-Stop) 的红线阈值
            </h4>
            <ul className="list-disc list-inside space-y-1 text-amber-800">
              <li>训练时患者指脉氧 SpO₂ 降至 &lt; 90%</li>
              <li>胸部切口疼痛指数爆表 VAS &gt; 7 分</li>
              <li>实时训练峰值压强突破安全上限 (&gt; 180 cmH₂O)</li>
              <li>胸腔引流管剧烈波动或出现持续 3 级以上大量漏气气泡</li>
              <li>出现突发性呼吸困难、头晕、冷汗或发绀</li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
};
