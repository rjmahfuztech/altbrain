import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Code, Cpu, MessageSquareText, PenTool, Lightbulb } from 'lucide-react';

const SUGGESTIONS = [
  {
    icon: Code,
    title: 'Write code',
    desc: 'Create a responsive React component using Tailwind CSS.',
    prompt: 'Write a beautiful React navbar component with responsive hamburger menu using Tailwind CSS.',
    iconColor: 'text-blue-500'
  },
  {
    icon: Lightbulb,
    title: 'Brainstorm',
    desc: 'Come up with unique naming concepts for an AI SaaS startup.',
    prompt: 'Brainstorm 10 catchy and unique brand names for a developer-focused productivity AI SaaS.',
    iconColor: 'text-amber-500'
  },
  {
    icon: PenTool,
    title: 'Refine writing',
    desc: 'Improve a professional email to request a timeline extension.',
    prompt: 'Rewrite this professionally: "Hey, can we extend the project timeline by a week? We hit some blocks."',
    iconColor: 'text-emerald-500'
  },
  {
    icon: Cpu,
    title: 'Explain',
    desc: 'Explain quantum computing in simple terms for a student.',
    prompt: 'Explain Quantum Computing in very simple terms with a real-life analogy that a 12-year old can understand.',
    iconColor: 'text-indigo-500'
  },
  {
    icon: MessageSquareText,
    title: 'Interview prep',
    desc: 'Practice a coding interview for a Senior React Engineer role.',
    prompt: 'Act as a Senior Frontend React interviewer. Ask me one hard React architecture question, then wait for my reply.',
    iconColor: 'text-rose-500'
  },
  {
    icon: Sparkles,
    title: 'Fun trivia',
    desc: 'Give me mind-blowing facts about space and black holes.',
    prompt: 'Tell me 3 mind-blowing and lesser-known facts about supermassive black holes.',
    iconColor: 'text-purple-500'
  }
];

export function WelcomeScreen({ onSelectPrompt }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
      }
    }
  };

  const itemVariants = {
    hidden: { y: 12, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 280,
        damping: 22
      }
    }
  };

  return (
    <div className="flex-grow flex flex-col items-center px-4 py-4 sm:py-8 overflow-y-auto max-w-4xl mx-auto w-full select-none">
      <div className="my-auto w-full flex flex-col items-center">

        {/* Hero Welcome Info */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, type: 'spring' }}
          className="text-center mb-6 sm:mb-8 flex flex-col items-center"
        >
          <div className="relative mb-3 sm:mb-4 flex items-center justify-center">
            <div className="absolute w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-brand-500/10 blur-xl animate-pulse-glow" />
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-brand-500 flex items-center justify-center shadow-xl shadow-brand-500/30 text-white relative z-10">
              <Sparkles size={26} className="sm:hidden stroke-[1.8]" />
              <Sparkles size={34} className="hidden sm:block stroke-[1.8]" />
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
            What can I help with?
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-xs sm:text-base max-w-md font-medium px-2">
            Ask anything, write code, or brainstorm ideas with AltBrain.
          </p>
        </motion.div>

        {/* Mobile Compact Pill Chips (ChatGPT / Gemini style) */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex sm:hidden flex-wrap justify-center gap-2 w-full max-w-sm"
        >
          {SUGGESTIONS.map((sug, idx) => {
            const Icon = sug.icon;
            return (
              <motion.button
                key={idx}
                variants={itemVariants}
                onClick={() => onSelectPrompt(sug.prompt)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-full border border-slate-200 dark:border-[#2a2a2e] bg-slate-50 dark:bg-[#161618] active:scale-95 hover:border-brand-500/50 transition-all text-xs font-medium text-slate-800 dark:text-slate-200 shadow-sm cursor-pointer"
              >
                <Icon size={15} className={sug.iconColor} />
                <span>{sug.title}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Desktop / Tablet Suggestion Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="hidden sm:grid sm:grid-cols-2 md:grid-cols-3 gap-3.5 w-full mt-2"
        >
          {SUGGESTIONS.map((sug, idx) => {
            const Icon = sug.icon;
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                onClick={() => onSelectPrompt(sug.prompt)}
                className="p-4 rounded-2xl border border-slate-200 dark:border-[#2a2a2e] bg-slate-50 dark:bg-[#161618] hover:border-brand-500/50 transition-all duration-200 cursor-pointer flex flex-col items-start text-left gap-2.5 group hover:-translate-y-0.5 shadow-sm"
              >
                <div className={`p-2 rounded-xl bg-white dark:bg-[#1e1e28] border border-slate-200 dark:border-[#2a2a2e] group-hover:border-brand-500/30 transition-all flex items-center justify-center ${sug.iconColor}`}>
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-500 transition-colors">
                    {sug.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {sug.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </div>
  );
}
