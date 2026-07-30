import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SystemTab, Patient, DeviceStatus, TrainingSession, SafetyAlert, GamificationScene } from './types';
import { initialPatients, initialDeviceStatus, initialSessions, initialAlerts } from './mockData';
import { Navbar } from './components/Navbar';
import { PatientHome } from './components/PatientApp/PatientHome';
import { TrainingSessionActive } from './components/PatientApp/TrainingSessionActive';
import { DoctorDashboard } from './components/DoctorSaaS/DoctorDashboard';
import { DeviceControlPanel } from './components/DeviceSimulator/DeviceControlPanel';
import { ClinicalPathwaysView } from './components/ClinicalPathways/ClinicalPathwaysView';
import { ClinicalAiConsultant } from './components/AiAssistant/ClinicalAiConsultant';
import { ArchitectureMapView } from './components/ArchitectureMap/ArchitectureMapView';

export default function App() {
  const [activeTab, setActiveTab] = useState<SystemTab>('patient_app');
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [activePatient, setActivePatient] = useState<Patient>(initialPatients[0]);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>(initialDeviceStatus);
  const [sessions, setSessions] = useState<TrainingSession[]>(initialSessions);
  const [alerts, setAlerts] = useState<SafetyAlert[]>(initialAlerts);
  const [voiceGuided, setVoiceGuided] = useState<boolean>(true);
  const [emergencyStopped, setEmergencyStopped] = useState<boolean>(false);

  // Active Training State in Patient App
  const [isTrainingActive, setIsTrainingActive] = useState<boolean>(false);
  const [activeGamificationScene, setActiveGamificationScene] = useState<GamificationScene>('dandelion');
  const [preTrainingVasPain, setPreTrainingVasPain] = useState<number>(3);

  const handleEmergencyStop = () => {
    if (!emergencyStopped) {
      setEmergencyStopped(true);
      setDeviceStatus((prev) => ({
        ...prev,
        curResistanceCmH2O: 0,
        targetResistanceCmH2O: 0,
        dampingValveAngle: 0,
      }));
      setIsTrainingActive(false);
    } else {
      setEmergencyStopped(false);
      setDeviceStatus((prev) => ({
        ...prev,
        curResistanceCmH2O: activePatient.targetInhaleResistance,
        targetResistanceCmH2O: activePatient.targetInhaleResistance,
        dampingValveAngle: 24,
      }));
    }
  };

  const handleStartTraining = (scene: GamificationScene, preVasPain: number) => {
    if (emergencyStopped) {
      alert('急停防压模式已关停阻力，请先解除急停按键');
      return;
    }
    setActiveGamificationScene(scene);
    setPreTrainingVasPain(preVasPain);
    setIsTrainingActive(true);
  };

  const handleFinishTraining = (newSession: TrainingSession) => {
    setSessions((prev) => [newSession, ...prev]);
    setIsTrainingActive(false);

    // Update patient MIP/MEP / VAS pain state
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === newSession.patientId) {
          return {
            ...p,
            painVas: newSession.postPainVas,
            mip: Math.max(p.mip, newSession.peakInhalePressure),
            mep: Math.max(p.mep, newSession.peakExhalePressure),
          };
        }
        return p;
      })
    );

    // Sync active patient
    setActivePatient((prev) => {
      if (prev.id === newSession.patientId) {
        return {
          ...prev,
          painVas: newSession.postPainVas,
          mip: Math.max(prev.mip, newSession.peakInhalePressure),
          mep: Math.max(prev.mep, newSession.peakExhalePressure),
        };
      }
      return prev;
    });
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatients((prev) => prev.map((p) => (p.id === updatedPatient.id ? updatedPatient : p)));
    if (activePatient.id === updatedPatient.id) {
      setActivePatient(updatedPatient);
    }
    // Update device target resistance
    setDeviceStatus((prev) => ({
      ...prev,
      targetResistanceCmH2O: updatedPatient.targetInhaleResistance,
      curResistanceCmH2O: updatedPatient.targetInhaleResistance,
    }));
  };

  const handleResolveAlert = (alertId: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, resolved: true } : a)));
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased selection:bg-teal-500 selection:text-white">
      
      {/* Universal Top Header Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        deviceStatus={deviceStatus}
        activePatient={activePatient}
        onEmergencyStop={handleEmergencyStop}
        emergencyStopped={emergencyStopped}
      />

      {/* Main Body View with Smooth AnimatePresence Transitions */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + (activeTab === 'patient_app' ? (isTrainingActive ? '-training' : '-home') : '')}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
          >
            {/* Tab 1: Patient App */}
            {activeTab === 'patient_app' && (
              <>
                {!isTrainingActive ? (
                  <PatientHome
                    patient={activePatient}
                    deviceStatus={deviceStatus}
                    onStartTraining={handleStartTraining}
                    recentSessions={sessions.filter((s) => s.patientId === activePatient.id)}
                    voiceGuided={voiceGuided}
                    setVoiceGuided={setVoiceGuided}
                    onSanitiseComplete={() => {
                      setDeviceStatus((prev) => ({
                        ...prev,
                        airwaySanitised: true,
                        lastSanitisedTime: `今日 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} (通过高效灭菌及感控备案)`,
                      }));
                    }}
                  />
                ) : (
                  <TrainingSessionActive
                    patient={activePatient}
                    deviceStatus={deviceStatus}
                    gamificationScene={activeGamificationScene}
                    preVasPain={preTrainingVasPain}
                    voiceGuided={voiceGuided}
                    onFinishTraining={handleFinishTraining}
                    onCancelTraining={() => setIsTrainingActive(false)}
                  />
                )}
              </>
            )}

            {/* Tab 2: Doctor SaaS Platform */}
            {activeTab === 'doctor_saas' && (
              <DoctorDashboard
                patients={patients}
                sessions={sessions}
                alerts={alerts}
                onUpdatePatient={handleUpdatePatient}
                activePatient={activePatient}
                setActivePatient={setActivePatient}
                onResolveAlert={handleResolveAlert}
              />
            )}

            {/* Tab 3: IoT Device Simulator */}
            {activeTab === 'device_simulator' && (
              <DeviceControlPanel
                deviceStatus={deviceStatus}
                setDeviceStatus={setDeviceStatus}
              />
            )}

            {/* Tab 4: Clinical Pathways & Safety Guardrails */}
            {activeTab === 'clinical_pathways' && <ClinicalPathwaysView />}

            {/* Tab 5: AI Clinical Assistant */}
            {activeTab === 'ai_assistant' && <ClinicalAiConsultant patient={activePatient} />}

            {/* Tab 6: Architecture Map */}
            {activeTab === 'architecture_map' && <ArchitectureMapView />}
          </motion.div>
        </AnimatePresence>
      </main>

    </div>
  );
}
