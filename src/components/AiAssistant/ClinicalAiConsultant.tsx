import React, { useState } from 'react';
import { Patient } from '../../types';
import { Bot, Send, User, Sparkles, AlertCircle, Loader2 } from 'lucide-react';

interface ClinicalAiConsultantProps {
  patient: Patient;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export const ClinicalAiConsultant: React.FC<ClinicalAiConsultantProps> = ({ patient }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `您好，${patient.name}！我是您的《胸外科智能呼吸康复 AI 助手》。我已经查阅了您的病历信息（${patient.surgeryType}，${patient.postOpDayText}）。关于您当前的呼吸锻炼、切口减痛咳嗽排痰或阻力适应，有任何疑问都可以随时问我！`,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputText, setInputText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const quickPrompts = [
    '术后带着胸腔引流管该怎么正确咳嗽排痰？',
    '训练时伤口比较痛，怎么做能减轻疼痛？',
    '我现在的吸气压 MIP 38 cmH₂O 属于什么水平？',
    '怎样练习能最大程度预防术后肺不张？',
  ];

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/rehab-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: patient.name,
          surgeryType: patient.surgeryType,
          postOpDay: patient.postOpDayText,
          mip: patient.mip,
          mep: patient.mep,
          vasPain: patient.painVas,
          question: textToSend,
        }),
      });

      const data = await res.json();
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.advice || data.fallback,
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: '网络连接稍有延迟。请保持双手按压胸部伤口，进行深慢吸气与有效咳嗽排痰；如遇剧烈胸痛或发热咯血，请立即告知护士。',
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex items-center space-x-3">
        <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
          <Bot className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">AI 胸外科呼吸康复智能问答</h2>
          <p className="text-xs text-slate-500">基于 Gemini AI - 已关联患者 {patient.name} ({patient.surgeryType}) 临床路径</p>
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-2xl text-xs font-semibold whitespace-nowrap border border-purple-200/80 transition-all shrink-0"
          >
            💡 {prompt}
          </button>
        ))}
      </div>

      {/* Chat History Box */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 min-h-[380px] max-h-[500px] overflow-y-auto space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start space-x-3 ${m.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 font-bold ${
              m.sender === 'user' ? 'bg-teal-600' : 'bg-purple-600'
            }`}>
              {m.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            <div className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed space-y-1 ${
              m.sender === 'user'
                ? 'bg-teal-600 text-white rounded-tr-none'
                : 'bg-slate-50 text-slate-800 border border-slate-200 rounded-tl-none'
            }`}>
              <div className="flex justify-between items-center text-[10px] opacity-70 mb-1">
                <span>{m.sender === 'user' ? '您' : 'AI 专科康复助手'}</span>
                <span>{m.time}</span>
              </div>
              <p className="whitespace-pre-wrap">{m.text}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center space-x-2 text-xs text-purple-600 font-semibold bg-purple-50 p-3 rounded-2xl max-w-xs border border-purple-100">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>AI 专科助手正在思考解答...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="bg-white rounded-2xl p-2.5 shadow-sm border border-slate-200 flex items-center space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="请输入您关于胸外科呼吸康复的疑问..."
          className="flex-1 bg-transparent px-3 py-2 text-xs text-slate-800 focus:outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || loading}
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
          <span>发送</span>
        </button>
      </div>

    </div>
  );
};
