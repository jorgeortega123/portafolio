import { describe, expect, it } from "vitest";
import { localeForPath, localizePath, splitLocale, switchLocalePath } from "../lib/i18n";

describe("i18n: mismas URLs que tenía Next.js", () => {
  it("separa el idioma del resto de la ruta", () => {
    expect(splitLocale("/es-ES/proyecto/x")).toEqual({ locale: "es-ES", path: "/proyecto/x" });
    expect(splitLocale("/zh-CN")).toEqual({ locale: "zh-CN", path: "/" });
    expect(splitLocale("/trabajo/jandrea")).toEqual({ locale: "en-US", path: "/trabajo/jandrea" });
  });

  it("inglés sin prefijo; español y chino con prefijo", () => {
    expect(localizePath("/", "en-US")).toBe("/");
    expect(localizePath("/", "es-ES")).toBe("/es-ES");
    expect(localizePath("/#me", "es-ES")).toBe("/es-ES#me");
    expect(localizePath("/proyecto/jet-match", "zh-CN")).toBe("/zh-CN/proyecto/jet-match");
    expect(localizePath("/es-ES/trabajo/jandrea", "zh-CN")).toBe("/es-ES/trabajo/jandrea");
  });

  it("no toca enlaces externos ni el blog", () => {
    expect(localizePath("https://github.com", "es-ES")).toBe("https://github.com");
    expect(localizePath("//cdn.x.com/a.js", "es-ES")).toBe("//cdn.x.com/a.js");
    expect(localizePath("/blog", "zh-CN")).toBe("/blog");
    expect(localizePath("/blog/mi-articulo", "es-ES")).toBe("/blog/mi-articulo");
    expect(localizePath("/sitemap.xml", "es-ES")).toBe("/sitemap.xml");
  });

  it("el blog y el panel se pintan en español", () => {
    expect(localeForPath("/blog")).toBe("es-ES");
    expect(localeForPath("/blog/vista-previa")).toBe("es-ES");
    expect(localeForPath("/admin")).toBe("es-ES");
    expect(localeForPath("/")).toBe("en-US");
    expect(localeForPath("/zh-CN/proyect")).toBe("zh-CN");
  });

  it("cambiar de idioma conserva la página", () => {
    expect(switchLocalePath("/trabajo/jandrea", "es-ES")).toBe("/es-ES/trabajo/jandrea");
    expect(switchLocalePath("/es-ES/trabajo/jandrea", "en-US")).toBe("/trabajo/jandrea");
    expect(switchLocalePath("/blog/x", "zh-CN")).toBe("/zh-CN");
  });
});
