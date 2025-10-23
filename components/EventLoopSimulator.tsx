import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { Level, Task, Step, I18nString } from '../types';
import { Area } from '../types';
import { CallStackIcon, WebApiIcon, TaskQueueIcon, MicrotaskQueueIcon, CodeIcon, ConsoleIcon, InfoIcon, EventLoopIcon } from './icons';
import { useI18n } from '../i18n';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import type { MotionProps } from 'framer-motion';

interface EventLoopSimulatorProps {
    level: Level;
}

const getTaskColor = (type: Task['type']) => {
    switch (type) {
        case 'sync': return 'bg-blue-500 border-blue-400';
        case 'setTimeout': return 'bg-orange-500 border-orange-400';
        case 'promise': return 'bg-purple-500 border-purple-400';
        case 'callback': return 'bg-green-500 border-green-400';
        default: return 'bg-gray-500 border-gray-400';
    }
};

const TaskBlock: React.FC<{ task: Task; remainingTime?: number }> = ({ task, remainingTime }) => {
    const hasTimer = task.type === 'setTimeout' && typeof remainingTime === 'number';
    return (
        <div className={`p-2 rounded-md text-center text-sm font-semibold shadow-lg border-b-4 transition-all duration-300 ${getTaskColor(task.type)}`}>
            {task.name}
             {hasTimer && (
                 <div className="mt-1 text-xs font-mono bg-black/20 rounded-full px-2 py-0.5 inline-block">
                    {`Timer: ${(remainingTime / 1000).toFixed(1)}s`}
                </div>
            )}
        </div>
    );
};


const AreaContainer: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; height?: string }> = ({ title, icon, children, height = 'h-48' }) => (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col shadow-inner">
        <div className="flex items-center gap-2 mb-3 text-lg font-bold text-cyan-300">
            {icon}
            <h3 >{title}</h3>
        </div>
        <div className={`flex-grow bg-gray-900/50 rounded-lg p-2 space-y-2 overflow-y-auto ${height}`}>
            {children}
        </div>
    </div>
);


export const EventLoopSimulator: React.FC<EventLoopSimulatorProps> = ({ level }) => {
    const [stepIndex, setStepIndex] = useState(0);
    const [tasks, setTasks] = useState<Record<Area, Task[]>>({
        [Area.CODE]: level.initialTasks,
        [Area.CALL_STACK]: [],
        [Area.WEB_APIS]: [],
        [Area.TASK_QUEUE]: [],
        [Area.MICROTASK_QUEUE]: [],
    });
    const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
    const [webApiTimers, setWebApiTimers] = useState<Record<number, number>>({});
    const timerIntervalRef = useRef<number | null>(null);
    const { t } = useI18n();

    // Static text definitions
    const T_AREAS: Record<string, I18nString> = {
        CODE: { en: 'Code', zh: '代码' },
        CONSOLE: { en: 'Console Output', zh: '控制台输出' },
        EXPLANATION: { en: 'Explanation', zh: '解释' },
        CALL_STACK: { en: 'Call Stack', zh: '调用栈' },
        WEB_APIS: { en: 'Web APIs', zh: 'Web API' },
        MICROTASK_QUEUE: { en: 'Microtask Queue', zh: '微任务队列' },
        TASK_QUEUE: { en: 'Task Queue', zh: '任务队列' },
        EVENT_LOOP: { en: 'Event Loop', zh: '事件循环' },
    };
    const T_CONTROLS = {
        RESET: { en: 'Reset', zh: '重置' },
        START: { en: 'Start', zh: '开始' },
        NEXT_STEP: { en: 'Next Step', zh: '下一步' },
    };
    const T_MESSAGES = {
        COMPLETE: { en: 'Simulation complete! Reset or try the next level.', zh: '模拟完成！请重置或尝试下一关。' },
        CLICK_TO_START: { en: 'Click "Start" to begin the simulation.', zh: '点击“开始”以启动模拟。' },
    };
    
    const cleanupTimers = () => {
        if (timerIntervalRef.current) {
            console.log('EventLoopSimulator: Clearing interval ID:', timerIntervalRef.current);
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
    };

    const resetState = () => {
        console.log(`EventLoopSimulator: Resetting state for level ${level.id}`);
        setStepIndex(0);
        setTasks({
            [Area.CODE]: level.initialTasks,
            [Area.CALL_STACK]: [],
            [Area.WEB_APIS]: [],
            [Area.TASK_QUEUE]: [],
            [Area.MICROTASK_QUEUE]: [],
        });
        setConsoleOutput([]);
        setWebApiTimers({});
        cleanupTimers();
    };

    useEffect(() => {
        console.log(`EventLoopSimulator: Level changed to ${level.id}. Initializing.`);
        resetState();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [level]);
    
    useEffect(() => {
        const activeTimers = Object.keys(webApiTimers).length > 0;
        console.log('EventLoopSimulator: Timer effect running. Active timers:', activeTimers, 'Current interval ref:', timerIntervalRef.current);

        if (activeTimers && !timerIntervalRef.current) {
            console.log('EventLoopSimulator: Starting timer interval.');
            timerIntervalRef.current = window.setInterval(() => {
                setWebApiTimers(prev => {
                    const newTimers = { ...prev };
                    let hasChanged = false;
                    for (const taskId in newTimers) {
                        if (newTimers[taskId] > 0) {
                            newTimers[taskId] = Math.max(0, newTimers[taskId] - 100);
                            hasChanged = true;
                        }
                    }
                    if (hasChanged) {
                        console.log('EventLoopSimulator: Timers updated. New state:', newTimers);
                    }
                    return hasChanged ? newTimers : prev;
                });
            }, 100);
        } else if (!activeTimers && timerIntervalRef.current) {
            console.log('EventLoopSimulator: No active timers. Cleaning up interval.');
            cleanupTimers();
        }

        return () => {
            console.log('EventLoopSimulator: Cleaning up timer effect.');
            cleanupTimers();
        }
    }, [webApiTimers]);


    const currentStep: Step | null = level.steps[stepIndex] || null;
    const isFinished = stepIndex >= level.steps.length;

    const handleNextStep = () => {
        if (isFinished) return;
        
        const step = level.steps[stepIndex];
        console.log(`EventLoopSimulator: Handling step ${stepIndex}`, step);
        const taskToMove = step.task;
        const taskToRemove = step.sourceTask || taskToMove;


        if (step.to === Area.WEB_APIS && taskToMove.duration) {
            console.log(`EventLoopSimulator: Adding timer for task ${taskToMove.id} with duration ${taskToMove.duration}`);
            setWebApiTimers(prev => ({ ...prev, [taskToMove.id]: taskToMove.duration }));
        }
        if (step.from === Area.WEB_APIS) {
            console.log(`EventLoopSimulator: Removing timer for task ${taskToRemove.id}`);
            setWebApiTimers(prev => {
                const newTimers = { ...prev };
                delete newTimers[taskToRemove.id];
                return newTimers;
            });
        }
        
        setTasks(prev => {
            const newTasks = { ...prev };
            
            // Remove from 'from' area if it exists
            if (step.from) {
                newTasks[step.from] = newTasks[step.from].filter(t => t.id !== taskToRemove.id);
            } else {
                 newTasks[Area.CODE] = newTasks[Area.CODE].filter(t => t.id !== taskToMove.id);
            }
            
            // Add to 'to' area
            if(step.to !== Area.CODE){
                 newTasks[step.to] = [...newTasks[step.to], taskToMove];
            }


            return newTasks;
        });

        if (step.consoleOutput) {
            setConsoleOutput(prev => [...prev, step.consoleOutput!]);
        }

        setStepIndex(prev => prev + 1);
    };
    
    const eventLoopActive = useMemo(() => {
      return tasks[Area.CALL_STACK].length === 0 && (tasks[Area.TASK_QUEUE].length > 0 || tasks[Area.MICROTASK_QUEUE].length > 0);
    }, [tasks]);

    // Fix: Explicitly type `motionProps` with `MotionProps` to fix the transition `ease` type error.
    const motionProps: MotionProps = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, scale: 0.8 },
        transition: { duration: 0.4, ease: 'easeInOut' },
    };

    return (
        <LayoutGroup>
            <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column: Code and Console */}
                    <div className="space-y-6">
                        <AreaContainer title={t(T_AREAS.CODE)} icon={<CodeIcon />} height="h-64">
                            <pre className="text-sm p-4 bg-gray-900 rounded-md whitespace-pre-wrap">
                                <code>{level.code}</code>
                            </pre>
                        </AreaContainer>

                        <AreaContainer title={t(T_AREAS.CONSOLE)} icon={<ConsoleIcon />} height="h-32">
                            {consoleOutput.map((line, index) => (
                            <div key={index} className="text-green-400 font-mono text-sm">> {line}</div>
                            ))}
                        </AreaContainer>
                    </div>

                    {/* Right Column: Explanation and Controls */}
                    <div className="bg-gray-800 rounded-xl p-6 flex flex-col justify-between shadow-inner">
                        <div>
                            <div className="flex items-center gap-3 mb-4 text-xl font-bold text-cyan-300">
                            <InfoIcon />
                            <h3>{t(T_AREAS.EXPLANATION)}</h3>
                            </div>
                            <p className="text-gray-300 h-28 lg:h-32 text-lg leading-relaxed overflow-y-auto">
                                {currentStep ? t(currentStep.explanation) : (isFinished ? t(T_MESSAGES.COMPLETE) : t(T_MESSAGES.CLICK_TO_START))}
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 mt-4">
                            <button onClick={resetState} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg transition-colors">
                                {t(T_CONTROLS.RESET)}
                            </button>
                            <button onClick={handleNextStep} disabled={isFinished} className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors">
                                {stepIndex === 0 ? t(T_CONTROLS.START) : t(T_CONTROLS.NEXT_STEP)}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bottom Row: Visualization Areas */}
                <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${eventLoopActive ? 'opacity-100' : 'opacity-0'}`}>
                        <EventLoopIcon className="w-24 h-24 text-cyan-400 animate-spin" />
                        <p className="text-center font-bold text-cyan-400 mt-2">{t(T_AREAS.EVENT_LOOP)}</p>
                </div>
                    
                <AreaContainer title={t(T_AREAS.CALL_STACK)} icon={<CallStackIcon />}>
                    <AnimatePresence>
                        {[...tasks[Area.CALL_STACK]].reverse().map(task => 
                            <motion.div key={task.id} layoutId={`task-${task.id}`} {...motionProps}>
                                <TaskBlock task={task} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </AreaContainer>
                    
                <AreaContainer title={t(T_AREAS.WEB_APIS)} icon={<WebApiIcon />}>
                    <AnimatePresence>
                        {tasks[Area.WEB_APIS].map(task => 
                             <motion.div key={task.id} layoutId={`task-${task.id}`} {...motionProps}>
                                <TaskBlock task={task} remainingTime={webApiTimers[task.id]} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </AreaContainer>

                <AreaContainer title={t(T_AREAS.MICROTASK_QUEUE)} icon={<MicrotaskQueueIcon />}>
                    <AnimatePresence>
                        {tasks[Area.MICROTASK_QUEUE].map(task => 
                            <motion.div key={task.id} layoutId={`task-${task.id}`} {...motionProps}>
                                <TaskBlock task={task} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </AreaContainer>

                <AreaContainer title={t(T_AREAS.TASK_QUEUE)} icon={<TaskQueueIcon />}>
                    <AnimatePresence>
                        {tasks[Area.TASK_QUEUE].map(task => 
                            <motion.div key={task.id} layoutId={`task-${task.id}`} {...motionProps}>
                                <TaskBlock task={task} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </AreaContainer>
                </div>
            </div>
        </LayoutGroup>
    );
};