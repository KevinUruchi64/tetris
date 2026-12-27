---
name: clima
description: Consulta el clima actual y el pronóstico de 3 días de La Paz, Bolivia (por defecto) o de otra ciudad. Usa esta skill siempre que pregunte por el clima, el tiempo, la temperatura, si va a llover, si conviene llevar paraguas o abrigo, o escriba /clima, aunque no mencione la skill.
---

# Clima

Ejecuta desde la raíz del proyecto:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .claude/skills/clima/scripts/clima.ps1
```

Sin parámetros consulta La Paz, Bolivia. Para otra ciudad, añade `-Ciudad "Cochabamba"`. Si el usuario pasa argumentos a `/clima`, úsalos como ciudad.

## Respuesta

- En español, breve: ubicación, condición actual y lo que se preguntó (lluvia, abrigo, etc.). Pronóstico solo si es útil.
- Menciona siempre la ubicación usada. Usa La Paz salvo que el usuario nombre otra ciudad. Solo si pide el clima de su ubicación actual, pasa `-Ciudad ""` (se calcula por IP y puede fallar).
- Si el script falla, informa el error. No inventes datos del clima.

## Fuente

[wttr.in](https://wttr.in), sin API key. Recibe la IP pública y, si se indica, la ciudad. No enviar otros datos.
