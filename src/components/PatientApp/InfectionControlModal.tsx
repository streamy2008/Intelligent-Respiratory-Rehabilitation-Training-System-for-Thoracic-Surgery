import React from 'react';
import { X, ShieldCheck, RefreshCw, CheckCircle, Sparkles } from 'lucide-react';
import { DeviceStatus } from '../../types';

interface InfectionControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceStatus: DeviceStatus;
  onSanitiseComplete: () => void;
}

export const InfectionControlModal: React.FC<InfectionControlModalProps> = ({
  isOpen,
  onClose,
  deviceStatus,
  onSanitiseComplete,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">院内感控与气道模块消毒日志</h3>
            <p className="text-xs text-slate-500">胸外科交叉感染防护 - 模块化易拆洗感控设计</p>
          </div>
        </div>

        {/* Current Status Card */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-5">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-500">呼吸模块卫生状态:</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> 模块符合感控规范
            </span>
          </div>
          <p className="text-xs text-slate-700 font-medium">
            上次消毒备案: <span className="text-teal-700">{deviceStatus.lastSanitisedTime}</span>
          </p>
        </div>

        {/* Modular Disassembly & Sanitization Checklist */}
        <div className="space-y-3 mb-6">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            模块拆卸与消毒流程指引
          </h4>

          <div className="flex items-start space-x-3 p-3 bg-teal-50/60 rounded-lg border border-teal-100">
            <div className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              1
            </div>
            <div className="text-xs">
              <p className="font-semibold text-slate-800">咬嘴与高效初效过滤器拆卸</p>
              <p className="text-slate-500">顺时针旋转45度脱卸一次性螺纹咬嘴，滤芯丢弃至黄色医疗废弃桶。</p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 bg-teal-50/60 rounded-lg border border-teal-100">
            <div className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              2
            </div>
            <div className="text-xs">
              <p className="font-semibold text-slate-800">透明气道腔体与阀门清洗</p>
              <p className="text-slate-500">卡扣式快拆气道舱，使用流动水浸泡冲洗冷凝水与痰液残留。</p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 bg-teal-50/60 rounded-lg border border-teal-100">
            <div className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              3
            </div>
            <div className="text-xs">
              <p className="font-semibold text-slate-800">环氧乙烷/过氧乙酸及高温灭菌</p>
              <p className="text-slate-500">耐受134℃高压蒸汽灭菌或0.2%过氧乙酸浸泡30分钟，彻底灭杀铜绿假单胞菌。</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={() => {
              onSanitiseComplete();
              onClose();
            }}
            className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-teal-600/30 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>登记今日已完成感控消毒</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};
