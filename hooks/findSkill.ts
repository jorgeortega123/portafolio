/** "Node.js", "nodejs" y "NodeJs" → "nodejs" */
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Busca una tecnología del catálogo por nombre, sin importar mayúsculas ni puntuación. */
export function findSkill<T extends { id: string }>(
  skills: T[],
  tag: string,
): T | undefined {
  const key = normalize(tag);
  return skills.find((skill) => normalize(skill.id) === key);
}
