import { useEffect, useState } from "react";

/**
 * Escribe y borra cada frase en bucle (el efecto de máquina de escribir del
 * hero original). Escribe a 50 ms por letra, borra a 12 ms y espera 2 s al
 * terminar cada frase.
 */
export default function Typewriter({ words, className = "" }: { words: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!words.length) return;
    const word = words[index % words.length];
    let delay = deleting ? 12 : 50;
    if (!deleting && text === word) delay = 2000;

    const timer = setTimeout(() => {
      if (!deleting && text === word) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      } else {
        setText(deleting ? text.slice(0, -1) : word.slice(0, text.length + 1));
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [text, deleting, index, words]);

  return (
    <span className={className}>
      {/* Para lectores de pantalla y buscadores, la primera frase completa. */}
      <span className="sr-only">{words[0]}</span>
      <span aria-hidden>
        {text}
        <span className="ml-0.5 inline-block w-[0.55ch] animate-blink bg-signal">&nbsp;</span>
      </span>
    </span>
  );
}
