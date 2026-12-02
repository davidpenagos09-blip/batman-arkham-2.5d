========================================================================
BATMAN: ARKHAM PROTOCOL 2.5D (WEBGL / THREE.JS)
========================================================================
Autor: Carlos David Penagos Martin
Asignatura: Fundamentos de Diseño de Software

ENLACES DEL PROYECTO:
- Repositorio GitHub: https://github.com/davidpenagos09-blip/batman-arkham-2.5d
- Juego en vivo (GitHub Pages): https://davidpenagos09-blip.github.io/batman-arkham-2.5d/

ARQUITECTURA Y PATRONES IMPLEMENTADOS:
- Arquitectura estricta Modelo-Vista-Controlador (MVC) separada en:
  * src/model/ (13 clases: Personaje, EntidadEscenario, Batman, Enemigo, etc.)
  * src/controller/ (5 controladores: Exploracion, Combate, Sigilo, Mejoras, DebugCrud)
  * src/view/ (RenderizadorWebGL.js con Three.js y carga dinámica FBX)
- Clases Abstractas: Personaje, EntidadEscenario
- Interfaces: ICombatible, IGuardable
- Patrones de Diseño: Singleton (NucleoJuego), Factory Method (EnemigoFactory), Strategy (GadgetStrategy)
- Diagramas UML incluidos en la carpeta /diagramas

CONTROLES DEL JUEGO:
- [A / D] o [Flechas]: Moverse izquierda / derecha
- [Espacio]: Saltar
- [J]: Golpe / Derribo silencioso (desde zonas de sombra)
- [C]: Contraataque (cuando aparece el icono azul sobre el enemigo)
- [E]: Usar Gadget equipado (Gancho o Batarang)
- [F]: Cambiar Gadget (Gancho <-> Batarang)
- [V]: Modo Detective
- [T]: Abrir / Cerrar Tienda de Mejoras WayneTech
- [P]: Pausar / Reanudar partida
- [F9]: Panel Debug CRUD (pruebas de entidades y cambio rápido de nivel)
