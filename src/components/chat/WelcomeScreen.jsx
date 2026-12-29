import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Code, Cpu, MessageSquareText, PenTool, Lightbulb } from 'lucide-react';

const SUGGESTIONS = [
  {
    icon: Code,
    title: 'Write some code',
    desc: 'Create a responsive React component using Tailwind CSS.',
    prompt: 'Write a beautiful React navbar component with responsive hamburger menu using Tailwind CSS.',
    iconColor: 'text-blue-500'
  },
  {
    icon: Lightbulb,
    title: 'Brainstorm ideas',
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
    title: 'Explain concepts',
    desc: 'Explain quantum computing in simple terms for a student.',
    prompt: 'Explain Quantum Computing in very simple terms with a real-life analogy that a 12-year old can understand.',
    iconColor: 'text-indigo-500'
  },
  {
    icon: MessageSquareText,
    title: 'Roleplay interview',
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
        staggerChildren: 0.08,
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 22
      }
    }
  };

  return (
    <div className="flex-grow flex flex-col justify-center items-center px-4 py-8 overflow-y-auto max-w-4xl mx-auto w-full select-none">
      
      {/* Hero Welcome Info */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="text-center mb-8 flex flex-col items-center"
      >
        <div className="relative mb-4 flex items-center justify-center">
          <div className="absolute w-24 h-24 rounded-full bg-brand-500/10 blur-xl animate-pulse-glow" />
          <div className="w-16 h-16 rounded-2xl bg-brand-500 flex items-center justify-center shadow-2xl shadow-brand-500/30 text-white relative z-10">
            <Sparkles size={36} className="stroke-[1.8]" />
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-none">
          Welcome to AltBrain
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-3 text-sm sm:text-base max-w-md font-medium">
          Your alternative browser intelligence. Ask anything, write code, analyze data, and get direct answers.
        </p>
      </motion.div>

      {/* Grid of Suggestion Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 w-full mt-2"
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
  );
}
