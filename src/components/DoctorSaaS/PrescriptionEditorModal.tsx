import React, { useState } from 'react';
import { Patient, Prescription } from '../../types';
import { X, Save, Stethoscope, Sliders } from 'lucide-react';

interface PrescriptionEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  onSavePrescription: (updatedPatient: Patient) => void;
}

export const PrescriptionEditorModal: React.FC<PrescriptionEditorModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSavePrescription,
}) => {
  const [inhaleRes, setInhaleRes] = useState<number>(patient.targetInhaleResistance);
  const [exhaleRes, setExhaleRes] = useState<number>(patient.targetExhaleResistance);
  const [mode, setMode] = useState<Patient['prescriptionMode']>(patient.prescriptionMode);

  if (!isOpen) return null;

  const handleSave = () => {
    onSavePrescription({
      ...patient,
      targetInhaleResistance: inhaleRes,
      targetExhaleResistance: exhaleRes,
      prescriptionMode: mode,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">调整 Auto RMT 呼吸康复处方</h3>
            <p className="text-xs text-slate-500">患者: {patient.name} ({patient.bedNumber}) - {patient.surgeryType}</p>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          {/* Prescription Mode Selector */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">训练模式</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-medium text-slate-800"
            >
              <option value="dual_rmt">双向吸呼气抗阻训练 (Dual RMT)</option>
              <option value="inspiratory_rmt">吸气肌力量专项 (Inspiratory RMT)</option>
              <option value="expiratory_rmt">呼气肌与排痰专项 (Expiratory RMT)</option>
              <option value="deep_inflation">防肺不张深度肺膨胀 (Deep Inflation)</option>
            </select>
          </div>

          {/* Inhale Resistance Slider */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800">目标吸气阻力 (Inhale)</span>
              <span className="font-mono font-bold text-teal-700 text-sm">{inhaleRes} cmH₂O</span>
            </div>
            <input
              type="range"
              min="3"
              max="150"
              value={inhaleRes}
              onChange={(e) => setInhaleRes(Number(e.target.value))}
              className="w-full accent-teal-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] text-slate-500">
              对应基线 MIP: {patient.mip} cmH₂O ({Math.round((inhaleRes / (patient.mip || 1)) * 100)}% 负荷)
            </p>
          </div>

          {/* Exhale Resistance Slider */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800">目标呼气阻力 (Exhale)</span>
              <span className="font-mono font-bold text-teal-700 text-sm">{exhaleRes} cmH₂O</span>
            </div>
            <input
              type="range"
              min="3"
              max="140"
              value={exhaleRes}
              onChange={(e) => setExhaleRes(Number(e.target.value))}
              className="w-full accent-teal-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] text-slate-500">
              对应基线 MEP: {patient.mep} cmH₂O ({Math.round((exhaleRes / (patient.mep || 1)) * 100)}% 负荷)
            </p>
          </div>

          {/* Clinical Safety Guideline Note */}
          <div className="bg-teal-50 p-3 rounded-xl border border-teal-100 text-[11px] text-teal-800">
            <strong>指南建议:</strong> 围手术期急性期（带引流管）阻力不宜超过 20 cmH₂O；出院居家期可逐步递增至 50-100 cmH₂O。
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 mt-6">
          <button
            onClick={handleSave}
            className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-teal-600/30 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>下发并更新处方</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
};
