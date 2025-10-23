
import { Level, Area, Task, I18nString } from '../types';

// Fix: Explicitly type the TASKS object to ensure all tasks conform to the Task interface.
const TASKS: { [key: string]: Task } = {
    START: { id: 1, name: 'script start', type: 'sync' },
    END: { id: 2, name: 'script end', type: 'sync' },
    LOG_HELLO: { id: 3, name: 'console.log("Hello")', type: 'sync' },
    LOG_WORLD: { id: 4, name: 'console.log("World")', type: 'sync' },
    LOG_PROMISE: { id: 5, name: 'console.log("Promise resolved")', type: 'promise' },
    LOG_TIMEOUT: { id: 6, name: 'console.log("Timeout done")', type: 'callback' },
    SET_TIMEOUT: { id: 7, name: 'setTimeout(callback, 1000)', type: 'setTimeout', duration: 1000 },
    PROMISE: { id: 8, name: 'Promise.resolve().then(callback)', type: 'promise' },
    LOG_A: { id: 10, name: 'console.log("A")', type: 'sync' },
    LOG_B: { id: 11, name: 'console.log("B")', type: 'sync' },
    LOG_C: { id: 12, name: 'console.log("C")', type: 'callback' },
    LOG_D: { id: 13, name: 'console.log("D")', type: 'promise' },
    LOG_E: { id: 14, name: 'console.log("E")', type: 'sync' },
    SET_TIMEOUT_0: { id: 15, name: 'setTimeout(callback, 0)', type: 'setTimeout', duration: 0 },

    // New tasks for L4
    LOG_D_SYNC: { id: 16, name: 'console.log("D")', type: 'sync' },
    LOG_B_CALLBACK: { id: 17, name: 'console.log("B")', type: 'callback' },
    SET_TIMEOUT_500_A: { id: 18, name: 'setTimeout(outer, 500)', type: 'setTimeout', duration: 500 },
    SET_TIMEOUT_500_B: { id: 19, name: 'setTimeout(inner, 500)', type: 'setTimeout', duration: 500 },
    
    // New tasks for L5
    LOG_1: { id: 20, name: 'console.log("1")', type: 'sync' },
    LOG_2: { id: 21, name: 'console.log("2")', type: 'callback' },
    LOG_3: { id: 22, name: 'console.log("3")', type: 'promise' },
    LOG_4: { id: 23, name: 'console.log("4")', type: 'callback' },
    LOG_5: { id: 24, name: 'console.log("5")', type: 'sync' },
    SET_TIMEOUT_0_L5_A: { id: 25, name: 'setTimeout(log 2, 0)', type: 'setTimeout', duration: 0 },
    SET_TIMEOUT_0_L5_B: { id: 26, name: 'setTimeout(log 4, 0)', type: 'setTimeout', duration: 0 },
    PROMISE_L5: { id: 27, name: 'Promise.resolve().then(...)', type: 'promise' },
};

export const LEVELS: Level[] = [
    {
        id: 1,
        title: { en: 'The Basics: setTimeout', zh: '基础知识: setTimeout' },
        description: { en: 'Understand how asynchronous operations like setTimeout interact with the Call Stack and Task Queue.', zh: '了解像 setTimeout 这样的异步操作如何与调用栈和任务队列交互。' },
        code: `console.log("Hello");\n\nsetTimeout(() => {\n  console.log("Timeout done");\n}, 1000);\n\nconsole.log("World");`,
        initialTasks: [TASKS.LOG_HELLO, TASKS.SET_TIMEOUT, TASKS.LOG_TIMEOUT, TASKS.LOG_WORLD],
        steps: [
            { to: Area.CALL_STACK, task: TASKS.LOG_HELLO, explanation: { en: 'The script starts. The first console.log is added to the Call Stack.', zh: '脚本开始执行。第一个 console.log 被添加到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_HELLO, consoleOutput: 'Hello', explanation: { en: 'log("Hello") executes and is removed from the stack. "Hello" is printed to the console.', zh: 'log("Hello") 执行并从调用栈中移除。“Hello”被打印到控制台。' } },
            { to: Area.CALL_STACK, task: TASKS.SET_TIMEOUT, explanation: { en: 'setTimeout is called and added to the Call Stack.', zh: 'setTimeout 被调用并添加到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.WEB_APIS, task: TASKS.SET_TIMEOUT, explanation: { en: 'The browser handles the timer for setTimeout. It is moved to Web APIs and removed from the stack.', zh: '浏览器处理 setTimeout 的计时器。它被移动到 Web API 区域并从调用栈中移除。' } },
            { to: Area.CALL_STACK, task: TASKS.LOG_WORLD, explanation: { en: 'The next console.log is added to the Call Stack.', zh: '下一个 console.log 被添加到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_WORLD, consoleOutput: 'World', explanation: { en: 'log("World") executes and is removed from the stack. "World" is printed to the console.', zh: 'log("World") 执行并从调用栈中移除。“World”被打印到控制台。' } },
            { from: Area.WEB_APIS, to: Area.TASK_QUEUE, task: TASKS.LOG_TIMEOUT, sourceTask: TASKS.SET_TIMEOUT, explanation: { en: 'The 1000ms timer finishes. The callback is moved to the Task Queue, waiting for the Call Stack to be empty.', zh: '1000毫秒的计时器完成。其回调函数被移动到任务队列，等待调用栈变空。' } },
            { from: Area.TASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_TIMEOUT, explanation: { en: 'The Event Loop sees the Call Stack is empty and moves the callback from the Task Queue to the Call Stack.', zh: '事件循环发现调用栈已空，并将回调从任务队列移动到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_TIMEOUT, consoleOutput: 'Timeout done', explanation: { en: 'The callback executes its console.log and is removed from the stack. The script is now finished.', zh: '回调函数执行其 console.log 并从调用栈中移除。脚本现已完成。' } },
        ]
    },
    {
        id: 2,
        title: { en: 'Priority Lane: Microtasks', zh: '优先通道: 微任务' },
        description: { en: 'Learn how Promises use the high-priority Microtask Queue, which runs before the Task Queue.', zh: '学习 Promise 如何使用高优先级的微任务队列，它在任务队列之前运行。' },
        code: `console.log("Start");\n\nsetTimeout(() => {\n  console.log("Timeout");\n}, 0);\n\nPromise.resolve().then(() => {\n  console.log("Promise");\n});\n\nconsole.log("End");`,
        initialTasks: [TASKS.START, TASKS.SET_TIMEOUT_0, TASKS.LOG_TIMEOUT, TASKS.PROMISE, TASKS.LOG_PROMISE, TASKS.END],
        steps: [
            { to: Area.CALL_STACK, task: TASKS.START, explanation: { en: 'Script starts, log("Start") is pushed to the Call Stack.', zh: '脚本开始，log("Start") 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.START, consoleOutput: 'Start', explanation: { en: 'log("Start") executes and is popped from the stack.', zh: 'log("Start") 执行并从调用栈中弹出。' } },
            { to: Area.CALL_STACK, task: TASKS.SET_TIMEOUT_0, explanation: { en: 'setTimeout(..., 0) is pushed to the Call Stack.', zh: 'setTimeout(..., 0) 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.WEB_APIS, task: TASKS.SET_TIMEOUT_0, explanation: { en: 'The browser handles the timer (even for 0ms) and pops setTimeout from the stack.', zh: '浏览器处理计时器（即使是0毫秒），并将 setTimeout 从调用栈中弹出。' } },
            { to: Area.CALL_STACK, task: TASKS.PROMISE, explanation: { en: 'Promise.resolve().then() is pushed to the Call Stack.', zh: 'Promise.resolve().then() 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.PROMISE, explanation: { en: 'The promise resolves immediately. Its .then() callback is scheduled in the Microtask Queue. The promise call is popped from the stack.', zh: 'Promise 立即解决。其 .then() 回调被安排在微任务队列中。Promise 调用从调用栈中弹出。' } },
            { to: Area.MICROTASK_QUEUE, task: TASKS.LOG_PROMISE, explanation: { en: 'The promise callback is now waiting in the Microtask Queue.', zh: 'Promise 回调现在正在微任务队列中等待。' } },
            { from: Area.WEB_APIS, to: Area.TASK_QUEUE, task: TASKS.LOG_TIMEOUT, sourceTask: TASKS.SET_TIMEOUT_0, explanation: { en: 'The 0ms timer finishes instantly. Its callback is moved to the Task Queue.', zh: '0毫秒计时器立即完成。其回调被移动到任务队列。' } },
            { to: Area.CALL_STACK, task: TASKS.END, explanation: { en: 'log("End") is pushed to the Call Stack.', zh: 'log("End") 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.END, consoleOutput: 'End', explanation: { en: 'log("End") executes. The main script is finished, and the stack is now empty.', zh: 'log("End") 执行。主脚本完成，调用栈现在为空。' } },
            { from: Area.MICROTASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_PROMISE, explanation: { en: 'The Event Loop checks for microtasks first. It finds the promise callback and moves it to the Call Stack.', zh: '事件循环首先检查微任务。它找到 Promise 回调并将其移动到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_PROMISE, consoleOutput: 'Promise', explanation: { en: 'The promise callback executes its log and is popped from the stack.', zh: 'Promise 回调执行其日志并从调用栈中弹出。' } },
            { from: Area.TASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_TIMEOUT, explanation: { en: 'The Microtask Queue is empty. The Event Loop now checks the Task Queue and moves the timeout callback to the Call Stack.', zh: '微任务队列为空。事件循环现在检查任务队列，并将超时回调移动到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_TIMEOUT, consoleOutput: 'Timeout', explanation: { en: 'The timeout callback executes its log and is popped from the stack. The program is finished.', zh: '超时回调执行其日志并从调用栈中弹出。程序完成。' } },
        ]
    },
     {
        id: 3,
        title: { en: 'Complex Interaction', zh: '复杂交互' },
        description: { en: 'A more complex scenario mixing synchronous code, promises, and timeouts to test your understanding.', zh: '一个混合了同步代码、Promise 和 setTimeout 的更复杂场景，用以测试您的理解。' },
        code: `console.log("A");\n\nsetTimeout(() => console.log("C"), 500);\n\nPromise.resolve().then(() => {\n  console.log("D");\n});\n\nconsole.log("B");`,
        initialTasks: [TASKS.LOG_A, TASKS.SET_TIMEOUT, TASKS.LOG_C, TASKS.PROMISE, TASKS.LOG_D, TASKS.LOG_B],
        steps: [
            { to: Area.CALL_STACK, task: TASKS.LOG_A, explanation: { en: 'The script begins. "A" is logged first as it\'s synchronous.', zh: '脚本开始执行。"A" 首先被记录，因为它是同步的。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_A, consoleOutput: 'A', explanation: { en: 'log("A") executes and is popped from the stack.', zh: 'log("A") 执行并从调用栈中弹出。' } },
            { to: Area.CALL_STACK, task: TASKS.SET_TIMEOUT, explanation: { en: 'setTimeout is pushed to the Call Stack.', zh: 'setTimeout 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.WEB_APIS, task: TASKS.SET_TIMEOUT, explanation: { en: 'setTimeout is handed off to the Web API to manage the 500ms timer.', zh: 'setTimeout 被交给 Web API 来管理500毫秒的计时器。' } },
            { to: Area.CALL_STACK, task: TASKS.PROMISE, explanation: { en: 'Promise.resolve().then() is pushed to the Call Stack.', zh: 'Promise.resolve().then() 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.PROMISE, explanation: { en: 'The promise resolves. Its callback (log "D") is placed in the Microtask Queue.', zh: 'Promise 解决。其回调（log "D"）被放置在微任务队列中。' } },
            { to: Area.MICROTASK_QUEUE, task: TASKS.LOG_D, explanation: { en: 'The promise callback now waits in the Microtask Queue.', zh: 'Promise 回调现在在微任务队列中等待。' } },
            { to: Area.CALL_STACK, task: TASKS.LOG_B, explanation: { en: 'The next synchronous code, log("B"), is pushed to the Call Stack.', zh: '下一个同步代码 log("B") 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_B, consoleOutput: 'B', explanation: { en: 'log("B") executes. The main script is done, and the Call Stack is empty.', zh: 'log("B") 执行。主脚本完成，调用栈为空。' } },
            { from: Area.MICROTASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_D, explanation: { en: 'The Event Loop prioritizes the Microtask Queue. The promise callback is moved to the Call Stack.', zh: '事件循环优先处理微任务队列。Promise 回调被移动到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_D, consoleOutput: 'D', explanation: { en: 'The promise callback executes, logging "D".', zh: 'Promise 回调执行，记录 "D"。' } },
            { from: Area.WEB_APIS, to: Area.TASK_QUEUE, task: TASKS.LOG_C, sourceTask: TASKS.SET_TIMEOUT, explanation: { en: 'After 500ms, the setTimeout timer completes. Its callback (log "C") is placed in the Task Queue.', zh: '500毫秒后，setTimeout 计时器完成。其回调（log "C"）被放置在任务队列中。' } },
            { from: Area.TASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_C, explanation: { en: 'The stack is empty and the Microtask Queue is empty. The Event Loop takes the callback from the Task Queue and moves it to the Call Stack.', zh: '调用栈和微任务队列都为空。事件循环从任务队列中取出回调并将其移动到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_C, consoleOutput: 'C', explanation: { en: 'The setTimeout callback executes, logging "C". The program is finished.', zh: 'setTimeout 回调执行，记录 "C"。程序完成。' } },
        ]
    },
    {
        id: 4,
        title: { en: 'Nested Timeouts', zh: '嵌套 Timeout' },
        description: { en: 'See what happens when you call a setTimeout from within another setTimeout callback.', zh: '看看当你在一个 setTimeout 回调中调用另一个 setTimeout 时会发生什么。' },
        code: `console.log("A");\n\nsetTimeout(() => {\n  console.log("B");\n  setTimeout(() => {\n    console.log("C");\n  }, 500);\n}, 500);\n\nconsole.log("D");`,
        initialTasks: [TASKS.LOG_A, TASKS.SET_TIMEOUT_500_A, TASKS.LOG_B_CALLBACK, TASKS.SET_TIMEOUT_500_B, TASKS.LOG_C, TASKS.LOG_D_SYNC],
        steps: [
            { to: Area.CALL_STACK, task: TASKS.LOG_A, explanation: { en: 'Script starts. Synchronous log("A") is pushed to the Call Stack.', zh: '脚本开始。同步的 log("A") 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_A, consoleOutput: 'A', explanation: { en: 'log("A") executes and is popped from the stack.', zh: 'log("A") 执行并从调用栈中弹出。' } },
            { to: Area.CALL_STACK, task: TASKS.SET_TIMEOUT_500_A, explanation: { en: 'The first setTimeout is pushed to the Call Stack.', zh: '第一个 setTimeout 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.WEB_APIS, task: TASKS.SET_TIMEOUT_500_A, explanation: { en: 'The outer timeout is handed to the Web API to begin its 500ms timer.', zh: '外部的 timeout 被交给 Web API 开始其500毫秒的计时。' } },
            { to: Area.CALL_STACK, task: TASKS.LOG_D_SYNC, explanation: { en: 'Synchronous log("D") is pushed to the Call Stack.', zh: '同步的 log("D") 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_D_SYNC, consoleOutput: 'D', explanation: { en: 'log("D") executes. Main script is finished, stack is now empty.', zh: 'log("D") 执行。主脚本完成，调用栈现在为空。' } },
            { from: Area.WEB_APIS, to: Area.TASK_QUEUE, task: TASKS.LOG_B_CALLBACK, sourceTask: TASKS.SET_TIMEOUT_500_A, explanation: { en: 'After 500ms, the outer timer finishes. Its callback (log "B") is placed in the Task Queue.', zh: '500毫秒后，外部计时器完成。其回调（log "B"）被放置在任务队列中。' } },
            { from: Area.TASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_B_CALLBACK, explanation: { en: 'The Event Loop moves the first callback to the now-empty Call Stack.', zh: '事件循环将第一个回调移动到现已为空的调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_B_CALLBACK, consoleOutput: 'B', explanation: { en: 'The callback executes, logging "B".', zh: '回调执行，记录 "B"。' } },
            { to: Area.CALL_STACK, task: TASKS.SET_TIMEOUT_500_B, explanation: { en: 'Inside the first callback, a new setTimeout is called and pushed to the stack.', zh: '在第一个回调内部，一个新的 setTimeout 被调用并推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.WEB_APIS, task: TASKS.SET_TIMEOUT_500_B, explanation: { en: 'The inner timeout is handed to the Web API for another 500ms timer. The first callback is now finished and popped.', zh: '内部的 timeout 被交给 Web API 进行另一个500毫秒的计时。第一个回调现在完成并弹出。' } },
            { from: Area.WEB_APIS, to: Area.TASK_QUEUE, task: TASKS.LOG_C, sourceTask: TASKS.SET_TIMEOUT_500_B, explanation: { en: 'After another 500ms, the inner timer finishes. Its callback (log "C") is placed in the Task Queue.', zh: '再过500毫秒，内部计时器完成。其回调（log "C"）被放置在任务队列中。' } },
            { from: Area.TASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_C, explanation: { en: 'The Event Loop moves the final callback to the empty Call Stack.', zh: '事件循环将最后的回调移动到空的调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_C, consoleOutput: 'C', explanation: { en: 'The callback executes, logging "C". The program is now complete.', zh: '回调执行，记录 "C"。程序现已完成。' } }
        ]
    },
    {
        id: 5,
        title: { en: 'Promises & Timeouts', zh: 'Promise 和 Timeout' },
        description: { en: 'A promise callback schedules a new timeout. Which runs first, the new timeout or an existing one?', zh: '一个 Promise 回调安排了一个新的 setTimeout。是新的 setTimeout 先运行，还是已有的那个先运行？' },
        code: `console.log("1");\n\nsetTimeout(() => {\n  console.log("2");\n}, 0);\n\nPromise.resolve().then(() => {\n  console.log("3");\n  setTimeout(() => {\n    console.log("4");\n  }, 0);\n});\n\nconsole.log("5");`,
        initialTasks: [TASKS.LOG_1, TASKS.SET_TIMEOUT_0_L5_A, TASKS.LOG_2, TASKS.PROMISE_L5, TASKS.LOG_3, TASKS.SET_TIMEOUT_0_L5_B, TASKS.LOG_4, TASKS.LOG_5],
        steps: [
            { to: Area.CALL_STACK, task: TASKS.LOG_1, explanation: { en: 'Script starts. log("1") is pushed to the Call Stack.', zh: '脚本开始。log("1") 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_1, consoleOutput: '1', explanation: { en: 'log("1") executes and is popped.', zh: 'log("1") 执行并弹出。' } },
            { to: Area.CALL_STACK, task: TASKS.SET_TIMEOUT_0_L5_A, explanation: { en: 'The first setTimeout(log 2) is pushed to the stack.', zh: '第一个 setTimeout(log 2) 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.WEB_APIS, task: TASKS.SET_TIMEOUT_0_L5_A, explanation: { en: 'The timer for log("2") is handed to the Web API.', zh: 'log("2") 的计时器被交给 Web API。' } },
            { to: Area.CALL_STACK, task: TASKS.PROMISE_L5, explanation: { en: 'The Promise is pushed to the stack.', zh: 'Promise 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.PROMISE_L5, explanation: { en: 'The Promise resolves, and its .then() callback (log 3) is placed in the Microtask Queue.', zh: 'Promise 解决，其 .then() 回调 (log 3) 被放置在微任务队列中。' } },
            { to: Area.MICROTASK_QUEUE, task: TASKS.LOG_3, explanation: { en: 'The promise callback waits in the high-priority Microtask Queue.', zh: 'Promise 回调在高优先级的微任务队列中等待。' } },
            { to: Area.CALL_STACK, task: TASKS.LOG_5, explanation: { en: 'The final synchronous call, log("5"), is pushed to the stack.', zh: '最后的同步调用 log("5") 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_5, consoleOutput: '5', explanation: { en: 'log("5") executes. The main script is now complete.', zh: 'log("5") 执行。主脚本现已完成。' } },
            { from: Area.WEB_APIS, to: Area.TASK_QUEUE, task: TASKS.LOG_2, sourceTask: TASKS.SET_TIMEOUT_0_L5_A, explanation: { en: 'The 0ms timer for log("2") finishes almost instantly and its callback is moved to the Task Queue.', zh: 'log("2") 的0毫秒计时器几乎立即完成，其回调被移动到任务队列。' } },
            { from: Area.MICROTASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_3, explanation: { en: 'The Event Loop empties the Microtask Queue first. The promise callback is moved to the Call Stack.', zh: '事件循环首先清空微任务队列。Promise 回调被移动到调用栈。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_3, consoleOutput: '3', explanation: { en: 'The promise callback executes, logging "3".', zh: 'Promise 回调执行，记录 "3"。' } },
            { to: Area.CALL_STACK, task: TASKS.SET_TIMEOUT_0_L5_B, explanation: { en: 'Inside the promise callback, a new setTimeout(log 4) is pushed to the stack.', zh: '在 Promise 回调内部，一个新的 setTimeout(log 4) 被推入调用栈。' } },
            { from: Area.CALL_STACK, to: Area.WEB_APIS, task: TASKS.SET_TIMEOUT_0_L5_B, explanation: { en: 'The timer for log("4") is handed to the Web API. The promise callback is now finished and popped.', zh: 'log("4") 的计时器被交给 Web API。Promise 回调现已完成并弹出。' } },
            { from: Area.WEB_APIS, to: Area.TASK_QUEUE, task: TASKS.LOG_4, sourceTask: TASKS.SET_TIMEOUT_0_L5_B, explanation: { en: 'The timer for log("4") finishes and its callback joins the Task Queue after log("2").', zh: 'log("4") 的计时器完成，其回调在 log("2") 之后加入任务队列。' } },
            { from: Area.TASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_2, explanation: { en: 'Microtask Queue is empty. The Event Loop processes the Task Queue, starting with the first item, log("2").', zh: '微任务队列为空。事件循环处理任务队列，从第一项 log("2") 开始。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_2, consoleOutput: '2', explanation: { en: 'The first timeout callback executes, logging "2".', zh: '第一个超时回调执行，记录 "2"。' } },
            { from: Area.TASK_QUEUE, to: Area.CALL_STACK, task: TASKS.LOG_4, explanation: { en: 'The Event Loop gets the next item from the Task Queue, log("4").', zh: '事件循环从任务队列中获取下一项 log("4")。' } },
            { from: Area.CALL_STACK, to: Area.CODE, task: TASKS.LOG_4, consoleOutput: '4', explanation: { en: 'The second timeout callback executes, logging "4". The program is finished.', zh: '第二个超时回调执行，记录 "4"。程序完成。' } },
        ]
    }
];