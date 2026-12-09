"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

type GenerateFn = (prompt: string) => Promise<string | null>;

interface ChatActionContextType {
  /** Genera un fondo con IA y lo pone en el hero. null si el hero no está montado. */
  generateBackground: GenerateFn | null;
  scrollToContact: (() => void) | null;
  /** El hero se registra al montarse y pasa null al desmontarse. */
  setGenerateBackground: (fn: GenerateFn | null) => void;
  setScrollToContact: (fn: (() => void) | null) => void;
}

const ChatActionContext = createContext<ChatActionContextType>({
  generateBackground: null,
  scrollToContact: null,
  setGenerateBackground: () => {},
  setScrollToContact: () => {},
});

export function ChatActionProvider({ children }: { children: ReactNode }) {
  // Las funciones registradas viven en refs y se exponen con envoltorios estables:
  // aunque el chat guarde una versión vieja, siempre llega al hero montado ahora
  // y no a uno ya desmontado (que generaba la imagen pero no la mostraba).
  const generateRef = useRef<GenerateFn | null>(null);
  const scrollRef = useRef<(() => void) | null>(null);
  const [hasGenerate, setHasGenerate] = useState(false);
  const [hasScroll, setHasScroll] = useState(false);

  const generate = useCallback<GenerateFn>(async (prompt) => (generateRef.current ? generateRef.current(prompt) : null), []);
  const scroll = useCallback(() => scrollRef.current?.(), []);

  const setGenerateBackground = useCallback((fn: GenerateFn | null) => {
    generateRef.current = fn;
    setHasGenerate(fn !== null);
  }, []);
  const setScrollToContact = useCallback((fn: (() => void) | null) => {
    scrollRef.current = fn;
    setHasScroll(fn !== null);
  }, []);

  const value = useMemo(
    () => ({
      generateBackground: hasGenerate ? generate : null,
      scrollToContact: hasScroll ? scroll : null,
      setGenerateBackground,
      setScrollToContact,
    }),
    [hasGenerate, hasScroll, generate, scroll, setGenerateBackground, setScrollToContact],
  );

  return <ChatActionContext.Provider value={value}>{children}</ChatActionContext.Provider>;
}

export function useChatAction() {
  return useContext(ChatActionContext);
}
