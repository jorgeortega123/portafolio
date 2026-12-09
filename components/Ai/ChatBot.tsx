"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  Bot,
  User,
  Loader2,
  X,
  MessageCircle,
  Trash2,
  Plus,
  Zap,
  GripHorizontal,
  Sparkles,
  Briefcase,
  FolderGit,
  Mail,
  ChevronRight,
} from "lucide-react";
import { useChatMemory, MemoryMessage } from "@/hooks/useChatMemory";
import { useIntentDetection, IntentType, DetectedIntent } from "@/hooks/useIntentDetection";
import { useChatAction } from "@/context/ChatActionContext";
import { useLocale } from "use-intl";

const API_BASE = "https://ai.jorge.it.com/ia";

const INTENT_LABELS: Record<IntentType, { es: string; en: string; color: string }> = {
  contact: { es: "Contacto", en: "Contact", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  email: { es: "Email", en: "Email", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  hire: { es: "Contratar", en: "Hire", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  skills: { es: "Skills", en: "Skills", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  experience: { es: "Experiencia", en: "Experience", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  projects: { es: "Proyectos", en: "Projects", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  wallpaper: { es: "Fondo", en: "Background", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  "contact-form": { es: "Formulario", en: "Form", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
  general: { es: "General", en: "General", color: "bg-primary-500/20 text-primary-300 border-primary-500/30" },
};

const TIPS = [
  { es: "Preguntame sobre mis skills", en: "Ask me about my skills" },
  { es: "Quieres ver mis proyectos?", en: "Want to see my projects?" },
  { es: "Te cuento mi experiencia?", en: "Shall I tell you my experience?" },
  { es: "Necesitas contactarme?", en: "Need to contact me?" },
  { es: "Puedo cambiar el fondo con IA!", en: "I can change the background with AI!" },
  { es: "Chatea conmigo!", en: "Chat with me!" },
];

const ACCENT_STYLES: Record<string, { iconBg: string; iconColor: string; hoverBorder: string }> = {
  cyan: { iconBg: "bg-primary-500/15", iconColor: "text-primary-300", hoverBorder: "hover:border-primary-500/40" },
  orange: { iconBg: "bg-primary-500/15", iconColor: "text-primary-300", hoverBorder: "hover:border-primary-500/40" },
  pink: { iconBg: "bg-primary-500/15", iconColor: "text-primary-300", hoverBorder: "hover:border-primary-500/40" },
  green: { iconBg: "bg-primary-500/15", iconColor: "text-primary-300", hoverBorder: "hover:border-primary-500/40" },
};

const SUGGESTIONS = [
  {
    id: "wallpaper",
    icon: Sparkles,
    accent: "cyan",
    titleEs: "Cambiar el fondo por un paisaje estrellado",
    titleEn: "Change background to a starry landscape",
    subtitleEs: "Genero una imagen con IA",
    subtitleEn: "AI-generated image",
  },
  {
    id: "experience",
    icon: Briefcase,
    accent: "orange",
    titleEs: "Donde puedo ver la experiencia de Jorge?",
    titleEn: "Where can I see Jorge's experience?",
    subtitleEs: "Te llevo a su trayectoria",
    subtitleEn: "Scroll to his career timeline",
  },
  {
    id: "projects",
    icon: FolderGit,
    accent: "pink",
    titleEs: "Mostrame los proyectos de Jorge",
    titleEn: "Show me Jorge's projects",
    subtitleEs: "Te llevo a su portfolio",
    subtitleEn: "Scroll to his portfolio",
  },
  {
    id: "contact",
    icon: Mail,
    accent: "green",
    titleEs: "Quiero contactar a Jorge",
    titleEn: "I want to contact Jorge",
    subtitleEs: "Te abro el formulario",
    subtitleEn: "Open the contact form",
  },
];

export default function ChatBot() {
  const locale = useLocale() || "es";
  const isSpanish = locale.startsWith("es");
  const { detectIntent } = useIntentDetection();
  const { generateBackground, scrollToContact } = useChatAction();

  const {
    messages,
    saveMessage,
    currentSessionId,
    sessions,
    createNewSession,
    switchSession,
    clearHistory,
    deleteSession,
  } = useChatMemory();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectedIntent, setDetectedIntent] = useState<DetectedIntent | null>(null);
  const [showSessions, setShowSessions] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [isChangingBg, setIsChangingBg] = useState(false);
  const [bgPrompt, setBgPrompt] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [tipVisible, setTipVisible] = useState(true);
  const [position, setPosition] = useState(() => {
    const chatW = window.innerWidth >= 640 ? 416 : 352;
    return { x: window.innerWidth - chatW - 24, y: window.innerHeight - 640 };
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // sendMessage es un useCallback: llama a la versión actual de executeActions, no a la de cuando se creó.
  const executeActionsRef = useRef<(text: string) => void>(() => {});
  const dragRef = useRef<{ startX: number; startY: number; startPosX: number; startPosY: number } | null>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const lastDragTimeRef = useRef(0);
  const lastDragPosRef = useRef({ x: 0, y: 0 });
  const momentumRef = useRef<number | null>(null);

  useEffect(() => {
    if (!currentSessionId) {
      createNewSession();
    }
  }, [currentSessionId, createNewSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Rotating invitation messages
  useEffect(() => {
    if (isOpen) return;
    const cycle = () => {
      setTipVisible(false);
      setTimeout(() => {
        setTipIndex((prev) => (prev + 1) % TIPS.length);
        setTipVisible(true);
      }, 400);
    };
    const id = setInterval(cycle, 3500);
    return () => clearInterval(id);
  }, [isOpen]);

  // Drag handlers with momentum
  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (momentumRef.current) {
      cancelAnimationFrame(momentumRef.current);
      momentumRef.current = null;
    }
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPosX: position.x,
      startPosY: position.y,
    };
    velocityRef.current = { vx: 0, vy: 0 };
    lastDragTimeRef.current = performance.now();
    lastDragPosRef.current = { x: e.clientX, y: e.clientY };

    const onMove = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = ev.clientX - dragRef.current.startX;
      const dy = ev.clientY - dragRef.current.startY;
      const newX = dragRef.current.startPosX + dx;
      const newY = dragRef.current.startPosY + dy;
      const maxX = window.innerWidth - (chatRef.current?.offsetWidth || 384);
      const maxY = window.innerHeight - (chatRef.current?.offsetHeight || 100);
      const clampedX = Math.max(0, Math.min(newX, maxX));
      const clampedY = Math.max(0, Math.min(newY, maxY));
      setPosition({ x: clampedX, y: clampedY });

      const now = performance.now();
      const dt = now - lastDragTimeRef.current;
      if (dt > 0) {
        velocityRef.current = {
          vx: (ev.clientX - lastDragPosRef.current.x) / dt,
          vy: (ev.clientY - lastDragPosRef.current.y) / dt,
        };
      }
      lastDragTimeRef.current = now;
      lastDragPosRef.current = { x: ev.clientX, y: ev.clientY };
    };

    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);

      // Apply momentum
      const FRICTION = 0.92;
      const MIN_SPEED = 0.01;
      let vx = velocityRef.current.vx * 16;
      let vy = velocityRef.current.vy * 16;

      if (Math.abs(vx) < MIN_SPEED && Math.abs(vy) < MIN_SPEED) return;

      const animate = () => {
        vx *= FRICTION;
        vy *= FRICTION;
        if (Math.abs(vx) < MIN_SPEED && Math.abs(vy) < MIN_SPEED) {
          momentumRef.current = null;
          return;
        }
        setPosition((prev) => {
          const maxX = window.innerWidth - (chatRef.current?.offsetWidth || 384);
          const maxY = window.innerHeight - (chatRef.current?.offsetHeight || 100);
          const nx = Math.max(0, Math.min(prev.x + vx, maxX));
          const ny = Math.max(0, Math.min(prev.y + vy, maxY));
          // Bounce off edges
          if (nx <= 0 || nx >= maxX) vx *= -0.4;
          if (ny <= 0 || ny >= maxY) vy *= -0.4;
          return { x: nx, y: ny };
        });
        momentumRef.current = requestAnimationFrame(animate);
      };
      momentumRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [position]);

  const generateId = () =>
    Date.now().toString(36) + Math.random().toString(36).substring(2, 9);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading || !currentSessionId) return;

      const intent = detectIntent(content, locale);
      setDetectedIntent(intent);

      // Auto-scroll based on intent
      const scrollMap: Record<string, string> = {
        contact: "contacto",
        "contact-form": "contacto",
        email: "contacto",
        experience: "trayectoria",
        skills: "perfil",
        projects: "proyectos",
      };
      const scrollTarget = scrollMap[intent.type];
      if (scrollTarget) {
        document.getElementById(scrollTarget)?.scrollIntoView({ behavior: "smooth" });
      }

      const userMessage: MemoryMessage = {
        id: generateId(),
        role: "user",
        content: content.trim(),
        timestamp: Date.now(),
      };

      saveMessage(userMessage);
      setInput("");
      setIsLoading(true);
      setError(null);
      setStreamingContent("");

      const assistantId = generateId();

      try {
        abortRef.current = new AbortController();

        const response = await fetch(`${API_BASE}/chat/memory`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: currentSessionId,
            message: content.trim(),
            intent: { type: intent.type, confidence: intent.confidence },
          }),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Error: ${response.status}`);
        }

        // Read text stream (toTextStreamResponse sends raw text)
        const reader = response.body?.getReader();
        if (!reader) throw new Error("No stream available");

        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          fullText += decoder.decode(value, { stream: true });
          setStreamingContent(fullText);
        }

        const assistantMessage: MemoryMessage = {
          id: assistantId,
          role: "assistant",
          content: fullText || "Sin respuesta del asistente.",
          timestamp: Date.now(),
        };

        setStreamingContent("");
        saveMessage(assistantMessage);
        executeActionsRef.current(fullText);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setStreamingContent("");
        setError(
          err instanceof Error ? err.message : isSpanish ? "Error desconocido" : "Unknown error"
        );
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [isLoading, currentSessionId, saveMessage, detectIntent, locale, isSpanish]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const performBackgroundGeneration = useCallback(
    async (prompt: string) => {
      if (!generateBackground) return;
      setBgPrompt(prompt);
      setIsChangingBg(true);
      try {
        const image = await generateBackground(prompt);
        saveMessage({
          id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
          role: "assistant",
          content: image
            ? isSpanish
              ? `Listo! Cambie el fondo a: "${prompt}". Te gusta o quieres otro?`
              : `Done! Background changed to: "${prompt}". Do you like it or want another?`
            : isSpanish
              ? "No pude generar el fondo esta vez. Quieres intentar de nuevo?"
              : "Couldn't generate the background this time. Want to try again?",
          image: image || undefined,
          timestamp: Date.now(),
        });
      } catch {
        saveMessage({
          id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
          role: "assistant",
          content: isSpanish
            ? "Hubo un error al generar el fondo. Intenta de nuevo."
            : "There was an error generating the background. Try again.",
          timestamp: Date.now(),
        });
      } finally {
        setIsChangingBg(false);
        setBgPrompt(null);
      }
    },
    [generateBackground, saveMessage, isSpanish]
  );

  const handleSuggestion = (s: typeof SUGGESTIONS[number]) => {
    setInput(isSpanish ? s.titleEs : s.titleEn);
    sendMessage(isSpanish ? s.titleEs : s.titleEn);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleQuickAction = (action: string) => {
    const actionMessages: Record<string, { es: string; en: string }> = {
      "Ver contacto": { es: "Como puedo contactar a Jorge?", en: "How can I contact Jorge?" },
      "Enviar email": { es: "Cual es el email de Jorge?", en: "What is Jorge's email?" },
      "Ver skills": { es: "Que tecnologias maneja Jorge?", en: "What technologies does Jorge know?" },
      "Ver proyectos": { es: "Que proyectos ha hecho Jorge?", en: "What projects has Jorge built?" },
      "Ver experiencia": { es: "Cuentame de la experiencia de Jorge", en: "Tell me about Jorge's experience" },
      "Contactar": { es: "Quiero contratar a Jorge", en: "I want to hire Jorge" },
      "Ver trayectoria": { es: "Cuentame de la trayectoria profesional de Jorge", en: "Tell me about Jorge's career" },
      "Ver LinkedIn": { es: "Como puedo ver el LinkedIn de Jorge?", en: "How can I see Jorge's LinkedIn?" },
      "Ver portfolio": { es: "Donde puedo ver los proyectos de Jorge?", en: "Where can I see Jorge's projects?" },
      "Ver email": { es: "Cual es el correo de Jorge?", en: "What is Jorge's email?" },
      "Ir a contacto": { es: "Quiero enviar un mensaje a Jorge", en: "I want to send a message to Jorge" },
    };

    // Real actions (execute frontend functions, not chat messages)
    if (action === "Cambiar fondo" || action === "Change background") {
      const defaultPrompts = [
        "Montanas nevadas con aurora boreal",
        "Ciudad futurista de noche con neones",
        "Bosque encantado con luz solar",
        "Oceano tropical con palmeras al atardecer",
      ];
      const prompt = defaultPrompts[Math.floor(Math.random() * defaultPrompts.length)];
      performBackgroundGeneration(prompt);
      return;
    }

    if (action === "Abrir contacto" || action === "Open contact") {
      if (scrollToContact) {
        scrollToContact();
        saveMessage({
          id: Date.now().toString(36),
          role: "assistant",
          content: isSpanish
            ? "Te lleve a la seccion de contacto. Ahi puedes enviarle un mensaje a Jorge."
            : "I took you to the contact section. You can send Jorge a message there.",
          timestamp: Date.now(),
        });
      }
      return;
    }

    const msg = actionMessages[action];
    if (msg) {
      sendMessage(isSpanish ? msg.es : msg.en);
    }
  };

  // Convert URLs in text to clickable links and parse action markers
  const renderText = (text: string) => {
    // Strip [ACTION:...] markers for display
    const cleanText = text.replace(/\[ACTION:[^\]]+\]/g, "").trim();
    const urlRegex = /(https?:\/\/[^\s<>)"']+)/g;
    const parts = cleanText.split(urlRegex);
    return parts.map((part, i) =>
      urlRegex.test(part) ? (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-primary-300 underline hover:text-primary-200">
          {part}
        </a>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  // Execute action markers from bot response
  const executeActions = (text: string) => {
    const wallpaperMatch = text.match(/\[ACTION:wallpaper:([^\]]+)\]/);
    if (wallpaperMatch && generateBackground) {
      performBackgroundGeneration(wallpaperMatch[1]);
    }
    if (/\[ACTION:contact\]/.test(text) && scrollToContact) {
      scrollToContact();
    }
  };
  executeActionsRef.current = executeActions;

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
        {/* Rotating tip text */}
        <span
          className={`text-gray-200 text-sm whitespace-nowrap bg-gray-900/70 backdrop-blur-sm px-3 py-1.5 rounded-full transition-all duration-400 cursor-pointer select-none ${
            tipVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2"
          }`}
          onClick={() => setIsOpen(true)}
        >
          {TIPS[tipIndex][isSpanish ? "es" : "en"]}
        </span>

        {/* Floating button */}
        <button
          onClick={() => setIsOpen(true)}
          className="relative bg-gradient-to-br from-primary-500 to-primary-700 hover:from-primary-400 hover:to-primary-600 text-white p-4 rounded-full shadow-lg shadow-primary-500/30 transition-all hover:scale-110 hover:shadow-primary-500/50 active:scale-95"
          aria-label="Abrir chat"
        >
          <span className="absolute inset-0 rounded-full bg-primary-400 animate-ping opacity-20" />
          <MessageCircle className="h-6 w-6 relative z-10" />
        </button>
      </div>
    );
  }

  return (
    <div
      ref={chatRef}
      className="fixed z-50 w-[22rem] sm:w-[26rem] bg-gray-900/95 backdrop-blur-xl border border-gray-700/60 rounded-3xl shadow-2xl shadow-black/60 flex flex-col max-h-[620px] will-change-[left,top] overflow-hidden ring-1 ring-white/5"
      style={{ left: position.x, top: position.y }}
    >
      {/* Header - draggable area */}
      <div
        onMouseDown={onDragStart}
        className="flex items-center justify-between px-4 py-3.5 border-b border-gray-700/60 cursor-grab active:cursor-grabbing select-none bg-gradient-to-r from-gray-900/90 via-gray-800/50 to-gray-900/90"
      >
        <div className="flex items-center gap-2.5">
          <GripHorizontal className="h-4 w-4 text-gray-600" />
          <div className="relative">
            <div className="w-2.5 h-2.5 bg-green-400 rounded-full" />
            <div className="absolute inset-0 w-2.5 h-2.5 bg-green-400 rounded-full animate-ping opacity-60" />
          </div>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-md shadow-primary-500/30">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div className="flex flex-col leading-tight">
            <h3 className="text-sm font-semibold text-gray-50">
              {isSpanish ? "Asistente de Jorge" : "Jorge's Assistant"}
            </h3>
            <span className="text-[11px] text-green-400 font-medium">
              {isSpanish ? "En linea" : "Online"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSessions(!showSessions)}
            className="text-gray-400 hover:text-gray-200 hover:bg-white/5 p-1.5 rounded-lg transition-colors"
            title={isSpanish ? "Sesiones" : "Sessions"}
          >
            <MessageCircle className="h-4 w-4" />
          </button>
          <button
            onClick={clearHistory}
            className="text-gray-400 hover:text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg transition-colors"
            title={isSpanish ? "Limpiar historial" : "Clear history"}
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-200 hover:bg-white/5 p-1.5 rounded-lg transition-colors"
            aria-label="Cerrar chat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Session list */}
      {showSessions && (
        <div className="border-b border-gray-700/60 max-h-40 overflow-y-auto bg-gray-900/40">
          <div className="p-2">
            <button
              onClick={() => {
                createNewSession();
                setShowSessions(false);
              }}
              className="flex items-center gap-2 w-full text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 p-2.5 rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" />
              {isSpanish ? "Nueva sesion" : "New session"}
            </button>
            {sessions.map((s) => (
              <div
                key={s.id}
                className={`flex items-center justify-between text-sm p-2.5 rounded-lg cursor-pointer transition-colors ${
                  s.id === currentSessionId
                  ? "bg-primary-600/20 text-primary-300"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span
                  className="truncate flex-1"
                  onClick={() => {
                    switchSession(s.id);
                    setShowSessions(false);
                  }}
                >
                  {s.title}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSession(s.id);
                  }}
                  className="text-gray-500 hover:text-red-400 ml-2 p-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Intent indicator */}
      {detectedIntent && detectedIntent.type !== "general" && (
        <div className="px-4 py-2 border-b border-gray-700/50 flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-primary-300" />
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full border ${
              INTENT_LABELS[detectedIntent.type]?.color || INTENT_LABELS.general.color
            }`}
          >
            {INTENT_LABELS[detectedIntent.type]?.[isSpanish ? "es" : "en"] ||
              detectedIntent.type}
          </span>
          {detectedIntent.suggestedActions.length > 0 && (
            <div className="flex gap-2 ml-auto">
              {detectedIntent.suggestedActions.slice(0, 2).map((action) => (
                <button
                  key={action}
                  onClick={() => handleQuickAction(action)}
                  className="text-xs text-primary-300 hover:text-primary-200 underline"
                >
                  {action}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-[280px]">
        {messages.length === 0 && !streamingContent && (
          <div className="py-2 space-y-5">
            {/* Welcome */}
            <div className="text-center px-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 mb-3.5 shadow-xl shadow-primary-500/30">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <p className="font-semibold text-gray-50 text-base">
                {isSpanish ? "Hola! Soy el asistente de Jorge" : "Hi! I'm Jorge's assistant"}
              </p>
              <p className="mt-1.5 text-gray-400 text-sm">
                {isSpanish
                  ? "Puedo hacer varias cosas por ti. Prueba una:"
                  : "I can do several things for you. Try one:"}
              </p>
            </div>

            {/* Suggestion list */}
            <div className="space-y-2.5">
              {SUGGESTIONS.map((s) => {
                const Icon = s.icon;
                const accent = ACCENT_STYLES[s.accent];
                return (
                  <button
                    key={s.id}
                    onClick={() => handleSuggestion(s)}
                    className={`group w-full flex items-center gap-3 p-3 rounded-2xl bg-gray-800/50 border border-gray-700/50 ${accent.hoverBorder} hover:bg-gray-800 transition-all text-left`}
                  >
                    <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${accent.iconBg}`}>
                      <Icon className={`h-5 w-5 ${accent.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-100 truncate">
                        {isSpanish ? s.titleEs : s.titleEn}
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {isSpanish ? s.subtitleEs : s.subtitleEn}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-600 group-hover:text-gray-300 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-2.5 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-md shadow-primary-500/20">
                <Bot className="h-4 w-4 text-white" />
              </div>
            )}

            <div
              className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 ${
                message.role === "user"
                  ? "bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-tr-md"
                  : "bg-gray-800/90 text-gray-100 rounded-tl-md border border-gray-700/50"
              }`}
            >
              {message.image && (
                <img
                  src={message.image}
                  alt="background"
                  className="rounded-xl w-full max-h-44 object-cover mb-2.5 border border-gray-700/50"
                />
              )}
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{renderText(message.content)}</p>
            </div>

            {message.role === "user" && (
              <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gray-700 flex items-center justify-center">
                <User className="h-4 w-4 text-gray-300" />
              </div>
            )}
          </div>
        ))}

        {/* Streaming message */}
        {streamingContent && (
          <div className="flex gap-2.5 justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-md shadow-primary-500/20">
              <Bot className="h-4 w-4 text-white" />
            </div>
            <div className="max-w-[78%] bg-gray-800/90 text-gray-100 rounded-2xl rounded-tl-md px-3.5 py-2.5 border border-gray-700/50">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{renderText(streamingContent)}</p>
            </div>
          </div>
        )}

        {/* Background generation loading */}
        {isChangingBg && (
          <div className="flex gap-2.5 justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-md shadow-primary-500/20">
              <Bot className="h-4 w-4 text-white animate-pulse" />
            </div>
            <div className="max-w-[78%] bg-gray-800/90 border border-primary-500/30 rounded-2xl rounded-tl-md px-3.5 py-3">
              <div className="flex items-center gap-2 mb-2.5">
                <Loader2 className="h-4 w-4 text-primary-300 animate-spin" />
                <span className="text-sm text-primary-200 font-medium">
                  {isSpanish ? "Generando imagen con IA..." : "Generating image with AI..."}
                </span>
              </div>
              {bgPrompt && (
                <div className="w-56 h-24 bg-gradient-to-br from-gray-700 via-gray-800 to-gray-700 rounded-xl animate-pulse flex items-center justify-center px-3">
                  <span className="text-xs text-gray-400 italic truncate">"{bgPrompt}"</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Loading dots (only when no streaming content yet) */}
        {isLoading && !streamingContent && (
          <div className="flex gap-2.5 justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-md shadow-primary-500/20">
              <Bot className="h-4 w-4 text-white" />
            </div>
            <div className="bg-gray-800/90 rounded-2xl rounded-tl-md px-4 py-3.5 border border-gray-700/50">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-900/40 border border-red-700/50 rounded-2xl p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-3 py-3 border-t border-gray-700/60 bg-gray-900/40">
        <div className="flex gap-2 items-center">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isSpanish ? "Escribe tu mensaje..." : "Type your message..."}
            className="flex-1 px-4 py-2.5 bg-gray-800/80 border border-gray-700/60 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm transition-all"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2.5 bg-gradient-to-br from-primary-600 to-primary-700 hover:from-primary-500 hover:to-primary-600 text-white rounded-xl transition-all shadow-md shadow-primary-500/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            aria-label="Enviar mensaje"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
