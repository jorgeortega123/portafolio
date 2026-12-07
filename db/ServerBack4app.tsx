// Las variables NEXT_PUBLIC_* se siguen leyendo con el mismo nombre (vite.config.ts
// las expone con envPrefix), así no hay que renombrarlas en Cloudflare Pages.
const PARSE_APPLICATION_ID = import.meta.env.NEXT_PUBLIC_APPLICATION_ID ?? "";
const PARSE_HOST_URL = "https://parseapi.back4app.com";
const PARSE_JAVASCRIPT_KEY = import.meta.env.NEXT_PUBLIC_JS_KEY;

// Parse es un bundle UMD solo para navegador: se carga al enviar el formulario
// para no romper el pre-renderizado.
let parsePromise: Promise<any> | null = null;
const loadParse = () =>
  (parsePromise ??= import(
    // @ts-ignore
    "parse/dist/parse.min.js"
  ).then((mod) => {
    const Parse = mod.default ?? mod;
    Parse.initialize(PARSE_APPLICATION_ID, PARSE_JAVASCRIPT_KEY);
    Parse.serverURL = PARSE_HOST_URL;
    return Parse;
  }));

/** Igual que el backend (/contact): letras de cualquier idioma, espacios, apóstrofo, punto y guion. */
export const NAME_PATTERN = /^[\p{L}\s'.-]+$/u;

export interface DatosFormulario {
  name: string;
  message: string;
  email: string;
}

export interface RespuestaFormulario {
  success: boolean;
  message: string;
  errors?: {
    name?: string;
    email?: string;
    message?: string;
  };
}

export const enviarDatosFormulario = async (
  datos: DatosFormulario
): Promise<RespuestaFormulario> => {
  const { name, email, message } = datos;
  try {
    const errors: Partial<DatosFormulario> = {};

    if (!NAME_PATTERN.test(datos.name.trim())) {
      errors.name = "El nombre solo puede contener letras";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) {
      errors.email = "Email no válido";
    }

    if (datos.message.split(" ").length < 3)
      errors.message = "Mínimo 3 palabras";

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: "Error de validación",
        errors,
      };
    }

    const correo = await fetch("https://ai.jorge.it.com/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message }),
    });
    if (!correo.ok) {
      const dataError = (await correo.json().catch(() => null)) as RespuestaFormulario | null;
      return {
        success: false,
        message: dataError?.message ?? "Error al enviar el formulario",
        errors: dataError?.errors,
      };
    }
    const Parse = await loadParse();
    const newMessage = new Parse.Object("Mensajes");
    newMessage.set("email", email);
    newMessage.set("message", message);
    newMessage.set("name", name);

    try {
      const result = await newMessage.save();
      return {
        success: true,
        message: `Se registró tu mensaje. ID:${result.id}.`,
      };
    } catch (error) {
      console.log(error);
      return {
        success: false,
        message: "Error al enviar el formulario",
      };
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Error desconocido",
    };
  }
};
