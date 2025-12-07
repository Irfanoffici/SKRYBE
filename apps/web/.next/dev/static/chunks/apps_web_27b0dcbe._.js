(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/web/app/components/whiteboard/CanvasEngine.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CanvasEngine
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
function CanvasEngine({ activeTool, color = '#FFFFFF', strokeSize = 2, initialStrokes = [], onSave }) {
    _s();
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [isDrawing, setIsDrawing] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // For MVP, we flatten the stroke structure if it comes nested in layers
    // The backend should return purified Stroke[] but we keep this safety check for now
    const strokesToRender = Array.isArray(initialStrokes) ? initialStrokes : [];
    const [strokes, setStrokes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(strokesToRender);
    const currentStroke = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    // Initialize Canvas
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CanvasEngine.useEffect": ()=>{
            const canvas = canvasRef.current;
            if (!canvas) return;
            const resize = {
                "CanvasEngine.useEffect.resize": ()=>{
                    const parent = canvas.parentElement;
                    if (parent) {
                        canvas.width = parent.clientWidth;
                        canvas.height = parent.clientHeight;
                        redraw();
                    }
                }
            }["CanvasEngine.useEffect.resize"];
            window.addEventListener('resize', resize);
            resize();
            return ({
                "CanvasEngine.useEffect": ()=>window.removeEventListener('resize', resize)
            })["CanvasEngine.useEffect"];
        }
    }["CanvasEngine.useEffect"], []);
    // Update strokes when initialStrokes changes (e.g. loaded from DB)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CanvasEngine.useEffect": ()=>{
            // Handle potentially nested data from new schema
            const incomingStrokes = Array.isArray(initialStrokes) ? initialStrokes : [];
            if (incomingStrokes.length > 0 && strokes.length === 0) {
                setStrokes(incomingStrokes);
            }
        }
    }["CanvasEngine.useEffect"], [
        initialStrokes
    ]);
    // Redraw logic
    const redraw = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CanvasEngine.useCallback[redraw]": ()=>{
            const canvas_0 = canvasRef.current;
            if (!canvas_0) return;
            const ctx = canvas_0.getContext('2d');
            if (!ctx) return;
            // Clear
            ctx.clearRect(0, 0, canvas_0.width, canvas_0.height);
            // Grid Pattern (Background Layer)
            drawGrid(ctx, canvas_0.width, canvas_0.height);
            // Draw all strokes
            strokes.forEach({
                "CanvasEngine.useCallback[redraw]": (stroke)=>drawStroke(ctx, stroke)
            }["CanvasEngine.useCallback[redraw]"]);
            if (currentStroke.current) {
                drawStroke(ctx, currentStroke.current);
            }
        }
    }["CanvasEngine.useCallback[redraw]"], [
        strokes
    ]);
    // Effect to trigger redraw when strokes change
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CanvasEngine.useEffect": ()=>{
            redraw();
        }
    }["CanvasEngine.useEffect"], [
        redraw
    ]);
    // Auto-save logic (Debounced)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CanvasEngine.useEffect": ()=>{
            if (!onSave) return;
            const timeout = setTimeout({
                "CanvasEngine.useEffect.timeout": ()=>{
                    onSave(strokes);
                }
            }["CanvasEngine.useEffect.timeout"], 800); // Debounce save: waits 800ms after last stroke
            return ({
                "CanvasEngine.useEffect": ()=>clearTimeout(timeout)
            })["CanvasEngine.useEffect"];
        }
    }["CanvasEngine.useEffect"], [
        strokes,
        onSave
    ]);
    const drawGrid = (ctx_0, w, h)=>{
        ctx_0.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx_0.lineWidth = 1;
        const gridSize = 40;
        ctx_0.beginPath();
        for(let x = 0; x <= w; x += gridSize){
            ctx_0.moveTo(x, 0);
            ctx_0.lineTo(x, h);
        }
        for(let y = 0; y <= h; y += gridSize){
            ctx_0.moveTo(0, y);
            ctx_0.lineTo(w, y);
        }
        ctx_0.stroke();
    };
    const drawStroke = (ctx_1, stroke_0)=>{
        if (!stroke_0 || !stroke_0.points || stroke_0.points.length < 2) return;
        ctx_1.beginPath();
        ctx_1.lineCap = 'round';
        ctx_1.lineJoin = 'round';
        ctx_1.strokeStyle = stroke_0.tool === 'eraser' ? '#0A0A0A' : stroke_0.color;
        ctx_1.lineWidth = stroke_0.tool === 'eraser' ? 20 : stroke_0.size;
        ctx_1.moveTo(stroke_0.points[0].x, stroke_0.points[0].y);
        for(let i = 1; i < stroke_0.points.length; i++){
            ctx_1.lineTo(stroke_0.points[i].x, stroke_0.points[i].y);
        }
        ctx_1.stroke();
    };
    // Event Handlers
    const startDrawing = (e)=>{
        if (activeTool === 'select') return;
        e.target.setPointerCapture(e.pointerId);
        setIsDrawing(true);
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x_0 = e.clientX - rect.left;
        const y_0 = e.clientY - rect.top;
        currentStroke.current = {
            points: [
                {
                    x: x_0,
                    y: y_0
                }
            ],
            color: activeTool === 'pen' ? color : '#0A0A0A',
            size: strokeSize,
            tool: activeTool
        };
    };
    const draw = (e_0)=>{
        if (!isDrawing || !currentStroke.current) return;
        const rect_0 = canvasRef.current?.getBoundingClientRect();
        if (!rect_0) return;
        const x_1 = e_0.clientX - rect_0.left;
        const y_1 = e_0.clientY - rect_0.top;
        currentStroke.current.points.push({
            x: x_1,
            y: y_1
        });
        redraw();
    };
    const endDrawing = (e_1)=>{
        if (!isDrawing || !currentStroke.current) return;
        e_1.target.releasePointerCapture(e_1.pointerId);
        setIsDrawing(false);
        const savedStroke = currentStroke.current;
        setStrokes((prev)=>{
            const newStrokes = [
                ...prev,
                savedStroke
            ];
            // Immediate save on stroke completion for snappy UX
            // Wrap in setTimeout to avoid "Cannot update component while rendering" error
            setTimeout(()=>{
                if (onSave) onSave(newStrokes);
            }, 0);
            return newStrokes;
        });
        currentStroke.current = null;
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("canvas", {
        ref: canvasRef,
        onPointerDown: startDrawing,
        onPointerMove: draw,
        onPointerUp: endDrawing,
        className: "touch-none w-full h-full cursor-crosshair"
    }, void 0, false, {
        fileName: "[project]/apps/web/app/components/whiteboard/CanvasEngine.tsx",
        lineNumber: 173,
        columnNumber: 10
    }, this);
}
_s(CanvasEngine, "EbGzFRSYcAarHny4h1lwaQKUeCM=");
_c = CanvasEngine;
var _c;
__turbopack_context__.k.register(_c, "CanvasEngine");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/app/components/whiteboard/ToolPalette.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ToolPalette
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pen$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Pen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pen.js [app-client] (ecmascript) <export default as Pen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eraser$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eraser$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eraser.js [app-client] (ecmascript) <export default as Eraser>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mouse$2d$pointer$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MousePointer2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/mouse-pointer-2.js [app-client] (ecmascript) <export default as MousePointer2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$minus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Minus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/minus.js [app-client] (ecmascript) <export default as Minus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
'use client';
;
;
;
;
const tools = [
    {
        id: 'select',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mouse$2d$pointer$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MousePointer2$3e$__["MousePointer2"],
        label: 'Select'
    },
    {
        id: 'pen',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pen$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Pen$3e$__["Pen"],
        label: 'Pen'
    },
    {
        id: 'eraser',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eraser$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eraser$3e$__["Eraser"],
        label: 'Eraser'
    },
    {
        id: 'shape',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$minus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Minus$3e$__["Minus"],
        label: 'Shape'
    }
];
function ToolPalette(t0) {
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(8);
    if ($[0] !== "77115e83c24c2b30d2c5a2b4840331f27ee523a7721fda7d4b51f69e9d9c75ab") {
        for(let $i = 0; $i < 8; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "77115e83c24c2b30d2c5a2b4840331f27ee523a7721fda7d4b51f69e9d9c75ab";
    }
    const { activeTool, onSelectTool } = t0;
    let t1;
    let t2;
    if ($[1] === Symbol.for("react.memo_cache_sentinel")) {
        t1 = {
            y: 20,
            opacity: 0
        };
        t2 = {
            y: 0,
            opacity: 1
        };
        $[1] = t1;
        $[2] = t2;
    } else {
        t1 = $[1];
        t2 = $[2];
    }
    let t3;
    if ($[3] !== activeTool || $[4] !== onSelectTool) {
        t3 = tools.map({
            "ToolPalette[tools.map()]": (tool)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    onClick: {
                        "ToolPalette[tools.map() > <button>.onClick]": ()=>onSelectTool(tool.id)
                    }["ToolPalette[tools.map() > <button>.onClick]"],
                    className: `p-3 rounded-xl transition-all relative group flex flex-col items-center justify-center
                        ${activeTool === tool.id ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]" : "text-zinc-400 hover:text-white hover:bg-white/10"}`,
                    title: tool.label,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(tool.icon, {
                            className: "w-5 h-5"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/components/whiteboard/ToolPalette.tsx",
                            lineNumber: 64,
                            columnNumber: 189
                        }, this),
                        activeTool === tool.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                            layoutId: "active-indicator",
                            className: "absolute -bottom-1 w-1 h-1 bg-black rounded-full"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/components/whiteboard/ToolPalette.tsx",
                            lineNumber: 64,
                            columnNumber: 249
                        }, this)
                    ]
                }, tool.id, true, {
                    fileName: "[project]/apps/web/app/components/whiteboard/ToolPalette.tsx",
                    lineNumber: 61,
                    columnNumber: 43
                }, this)
        }["ToolPalette[tools.map()]"]);
        $[3] = activeTool;
        $[4] = onSelectTool;
        $[5] = t3;
    } else {
        t3 = $[5];
    }
    let t4;
    if ($[6] !== t3) {
        t4 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
            initial: t1,
            animate: t2,
            className: "fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#0E0E0E]/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex gap-2 shadow-2xl z-50 transform hover:scale-105 transition-transform duration-300",
            children: t3
        }, void 0, false, {
            fileName: "[project]/apps/web/app/components/whiteboard/ToolPalette.tsx",
            lineNumber: 74,
            columnNumber: 10
        }, this);
        $[6] = t3;
        $[7] = t4;
    } else {
        t4 = $[7];
    }
    return t4;
}
_c = ToolPalette;
var _c;
__turbopack_context__.k.register(_c, "ToolPalette");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/supabase.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/index.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/createBrowserClient.js [app-client] (ecmascript)");
;
const createClient = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createBrowserClient"])(("TURBOPACK compile-time value", "https://yjpoatvxsavloyfrrkxu.supabase.co"), ("TURBOPACK compile-time value", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlqcG9hdHZ4c2F2bG95ZnJya3h1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUwOTIyNTEsImV4cCI6MjA4MDY2ODI1MX0.hhQpOR3skg5qMB-CLjMYtWou7MD1RAGlG_h0UDOi7Tw"));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WhiteboardClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$components$2f$whiteboard$2f$CanvasEngine$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/app/components/whiteboard/CanvasEngine.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$components$2f$whiteboard$2f$ToolPalette$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/app/components/whiteboard/ToolPalette.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-left.js [app-client] (ecmascript) <export default as ChevronLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$share$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Share2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/share-2.js [app-client] (ecmascript) <export default as Share2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$ellipsis$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MoreHorizontal$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/ellipsis.js [app-client] (ecmascript) <export default as MoreHorizontal>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$save$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Save$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/save.js [app-client] (ecmascript) <export default as Save>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$zap$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Zap$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/zap.js [app-client] (ecmascript) <export default as Zap>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-client] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$supabase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/supabase.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
function WhiteboardClient() {
    _s();
    const params = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useParams"])();
    const [activeTool, setActiveTool] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('pen');
    const [initialStrokes, setInitialStrokes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [currentStrokes, setCurrentStrokes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [pageId, setPageId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('saved');
    const [supabase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "WhiteboardClient.useState": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$supabase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createClient"])()
    }["WhiteboardClient.useState"]);
    // Load initial data
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "WhiteboardClient.useEffect": ()=>{
            const loadPage = {
                "WhiteboardClient.useEffect.loadPage": async ()=>{
                    if (!params.id) return;
                    try {
                        const { data: { session } } = await supabase.auth.getSession();
                        if (!session) {
                            console.error('No session');
                            return;
                        }
                        const backendUrl = ("TURBOPACK compile-time value", "http://localhost:4000") || 'http://localhost:4000';
                        const response = await fetch(`${backendUrl}/api/notebooks/${params.id}/pages`, {
                            headers: {
                                'Authorization': `Bearer ${session.access_token}`
                            }
                        });
                        if (response.ok) {
                            const pages = await response.json();
                            if (pages && pages.length > 0) {
                                const page = pages[0];
                                setPageId(page.id);
                                // Load strokes from the strokes field
                                let loadedStrokes = [];
                                if (page.strokes) {
                                    try {
                                        loadedStrokes = JSON.parse(page.strokes);
                                    } catch (e) {
                                        console.error('Failed to parse strokes:', e);
                                    }
                                }
                                setInitialStrokes(loadedStrokes);
                                setCurrentStrokes(loadedStrokes);
                                console.log('Loaded strokes:', loadedStrokes.length);
                            }
                        }
                    } catch (error) {
                        console.error('Failed to load page:', error);
                    } finally{
                        setLoading(false);
                    }
                }
            }["WhiteboardClient.useEffect.loadPage"];
            loadPage();
        }
    }["WhiteboardClient.useEffect"], [
        params.id,
        supabase
    ]);
    // Auto-save when strokes change
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "WhiteboardClient.useEffect": ()=>{
            if (currentStrokes.length === 0 && initialStrokes.length === 0) return;
            if (JSON.stringify(currentStrokes) === JSON.stringify(initialStrokes)) return;
            const autoSaveTimer = setTimeout({
                "WhiteboardClient.useEffect.autoSaveTimer": ()=>{
                    saveStrokes();
                }
            }["WhiteboardClient.useEffect.autoSaveTimer"], 2000); // Auto-save after 2 seconds of inactivity
            return ({
                "WhiteboardClient.useEffect": ()=>clearTimeout(autoSaveTimer)
            })["WhiteboardClient.useEffect"];
        }
    }["WhiteboardClient.useEffect"], [
        currentStrokes
    ]);
    // Save function
    const saveStrokes = async ()=>{
        if (status === 'saving') return;
        setStatus('saving');
        try {
            const { data: { session: session_0 } } = await supabase.auth.getSession();
            if (!session_0) throw new Error('No session');
            const backendUrl_0 = ("TURBOPACK compile-time value", "http://localhost:4000") || 'http://localhost:4000';
            const payload = {
                content: JSON.stringify(currentStrokes)
            };
            let response_0;
            if (pageId) {
                // Update existing page
                response_0 = await fetch(`${backendUrl_0}/api/notebooks/${params.id}/pages/${pageId}/strokes`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session_0.access_token}`
                    },
                    body: JSON.stringify(payload)
                });
            } else {
                // Create new page
                response_0 = await fetch(`${backendUrl_0}/api/notebooks/${params.id}/pages`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session_0.access_token}`
                    },
                    body: JSON.stringify(payload)
                });
            }
            if (response_0.ok) {
                const result = await response_0.json();
                if (result.id && !pageId) setPageId(result.id);
                setInitialStrokes(currentStrokes);
                setStatus('saved');
                console.log('✅ Saved successfully');
            } else {
                console.error('Save failed:', response_0.status);
                setStatus('error');
            }
        } catch (error_0) {
            console.error('Save error:', error_0);
            setStatus('error');
        }
    };
    // Manual save
    const handleManualSave = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "WhiteboardClient.useCallback[handleManualSave]": ()=>{
            saveStrokes();
        }
    }["WhiteboardClient.useCallback[handleManualSave]"], [
        currentStrokes,
        pageId,
        params.id,
        supabase
    ]);
    // Force save (immediate)
    const handleForceSave = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "WhiteboardClient.useCallback[handleForceSave]": ()=>{
            saveStrokes();
        }
    }["WhiteboardClient.useCallback[handleForceSave]"], [
        currentStrokes,
        pageId,
        params.id,
        supabase
    ]);
    // Discard changes
    const handleDiscard = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "WhiteboardClient.useCallback[handleDiscard]": ()=>{
            if (confirm('Discard all unsaved changes?')) {
                setCurrentStrokes(initialStrokes);
                setStatus('saved');
            }
        }
    }["WhiteboardClient.useCallback[handleDiscard]"], [
        initialStrokes
    ]);
    // Handle stroke updates from canvas
    const handleStrokesUpdate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "WhiteboardClient.useCallback[handleStrokesUpdate]": (strokes)=>{
            setCurrentStrokes(strokes);
            setStatus('unsaved');
        }
    }["WhiteboardClient.useCallback[handleStrokesUpdate]"], []);
    // Keyboard shortcut
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "WhiteboardClient.useEffect": ()=>{
            const handleKeyDown = {
                "WhiteboardClient.useEffect.handleKeyDown": (e_0)=>{
                    if ((e_0.ctrlKey || e_0.metaKey) && e_0.key === 's') {
                        e_0.preventDefault();
                        handleManualSave();
                    }
                }
            }["WhiteboardClient.useEffect.handleKeyDown"];
            window.addEventListener('keydown', handleKeyDown);
            return ({
                "WhiteboardClient.useEffect": ()=>window.removeEventListener('keydown', handleKeyDown)
            })["WhiteboardClient.useEffect"];
        }
    }["WhiteboardClient.useEffect"], [
        handleManualSave
    ]);
    const hasUnsavedChanges = JSON.stringify(currentStrokes) !== JSON.stringify(initialStrokes);
    if (loading) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "h-screen w-screen bg-[#0A0A0A] flex items-center justify-center",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-white",
                children: "Loading whiteboard..."
            }, void 0, false, {
                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                lineNumber: 171,
                columnNumber: 17
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
            lineNumber: 170,
            columnNumber: 12
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-screen w-screen bg-[#0A0A0A] relative overflow-hidden flex flex-col",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 pointer-events-none",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pointer-events-auto flex items-center gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: "/dashboard",
                                className: "p-2 ml-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                    className: "w-6 h-6"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                    lineNumber: 179,
                                    columnNumber: 25
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                lineNumber: 178,
                                columnNumber: 21
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                        className: "text-white font-medium",
                                        children: [
                                            "Notebook ",
                                            params.id ? typeof params.id === 'string' ? params.id.slice(0, 8) : '' : '',
                                            "..."
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 182,
                                        columnNumber: 25
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: `text-xs flex items-center gap-2 ${status === 'error' ? 'text-red-400' : status === 'saving' ? 'text-yellow-400' : hasUnsavedChanges ? 'text-orange-400' : 'text-green-400'}`,
                                        children: [
                                            status === 'saved' && !hasUnsavedChanges && '✓ Auto-saved',
                                            status === 'saving' && '⏳ Saving...',
                                            status === 'unsaved' && '● Unsaved changes',
                                            status === 'error' && '✗ Error saving'
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 185,
                                        columnNumber: 25
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                lineNumber: 181,
                                columnNumber: 21
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                        lineNumber: 177,
                        columnNumber: 17
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pointer-events-auto flex gap-2 mr-2",
                        children: [
                            hasUnsavedChanges && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: handleDiscard,
                                className: "px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 flex items-center gap-2 transition-colors",
                                title: "Discard changes",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 197,
                                        columnNumber: 29
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-sm font-medium",
                                        children: "Discard"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 198,
                                        columnNumber: 29
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                lineNumber: 196,
                                columnNumber: 43
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: handleManualSave,
                                disabled: status === 'saving',
                                className: `px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${status === 'saving' ? 'bg-yellow-500/20 text-yellow-400' : hasUnsavedChanges ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400' : 'bg-green-500/20 text-green-400'} disabled:opacity-50 disabled:cursor-not-allowed`,
                                title: "Save (Ctrl+S)",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$save$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Save$3e$__["Save"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 203,
                                        columnNumber: 25
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-sm font-medium",
                                        children: status === 'saving' ? 'Saving...' : hasUnsavedChanges ? 'Save' : 'Saved'
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 204,
                                        columnNumber: 25
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                lineNumber: 202,
                                columnNumber: 21
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: handleForceSave,
                                disabled: status === 'saving',
                                className: "px-3 py-2 rounded-lg bg-[#7F5AF0] hover:bg-[#6f4ce0] text-white flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                                title: "Force save immediately",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$zap$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Zap$3e$__["Zap"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 211,
                                        columnNumber: 25
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-sm font-medium",
                                        children: "Force"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                        lineNumber: 212,
                                        columnNumber: 25
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                lineNumber: 210,
                                columnNumber: 21
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$share$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Share2$3e$__["Share2"], {
                                    className: "w-5 h-5"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                    lineNumber: 216,
                                    columnNumber: 25
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                lineNumber: 215,
                                columnNumber: 21
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$ellipsis$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MoreHorizontal$3e$__["MoreHorizontal"], {
                                    className: "w-5 h-5"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                    lineNumber: 219,
                                    columnNumber: 25
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                                lineNumber: 218,
                                columnNumber: 21
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                        lineNumber: 194,
                        columnNumber: 17
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                lineNumber: 176,
                columnNumber: 13
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 w-full h-full bg-[#0A0A0A] relative",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$components$2f$whiteboard$2f$CanvasEngine$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    activeTool: activeTool,
                    initialStrokes: initialStrokes,
                    onSave: handleStrokesUpdate
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                    lineNumber: 226,
                    columnNumber: 17
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                lineNumber: 225,
                columnNumber: 13
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$components$2f$whiteboard$2f$ToolPalette$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                activeTool: activeTool,
                onSelectTool: setActiveTool
            }, void 0, false, {
                fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
                lineNumber: 230,
                columnNumber: 13
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/components/whiteboard-page/WhiteboardClient.tsx",
        lineNumber: 174,
        columnNumber: 10
    }, this);
}
_s(WhiteboardClient, "5U6CzuMVeLY9UsIjXD/+X5MivIo=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useParams"]
    ];
});
_c = WhiteboardClient;
var _c;
__turbopack_context__.k.register(_c, "WhiteboardClient");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_web_27b0dcbe._.js.map