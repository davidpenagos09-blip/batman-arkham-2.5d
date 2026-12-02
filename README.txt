========================================================================
BATMAN: ARKHAM PROTOCOL 2.5D (WEBGL / THREE.JS)
========================================================================
Autor: Carlos David Penagos Martin
Asignatura: Fundamentos de Diseño de Software

ENLACES DEL PROYECTO:
- Repositorio GitHub: https://github.com/davidpenagos09-blip/batman-arkham-2.5d
- Juego en vivo (GitHub Pages): https://davidpenagos09-blip.github.io/batman-arkham-2.5d/

------------------------------------------------------------------------
MAPEO DE TRAZABILIDAD (RÚBRICA DE EVALUACIÓN -> CÓDIGO FUENTE)
------------------------------------------------------------------------

1. CLASES DEL MODELO (src/model/ - 13 clases respaldadas en /diagramas):
   - Personaje.js              -> Clase base abstracta para entidades vivas.
   - EntidadEscenario.js       -> Clase base abstracta para objetos de sala.
   - Batman.js                 -> Protagonista jugable, atributos y estado.
   - Enemigo.js                -> Enemigos comunes, mini-jefes y jefe final.
   - ZonaSombra.js             -> Puntos elevados de sigilo (gárgolas/vigas).
   - CofreMejora.js            -> Puntos de intercambio de puntos por mejoras.
   - SalaNivel.js              -> Estructura de cada uno de los 5 niveles.
   - NucleoJuego.js            -> Gestor central de estado, puntuación y nivel.
   - EnemigoFactory.js         -> Fábrica de arquetipos y jefes por nivel.
   - GadgetStrategy.js         -> Interfaz/base de comportamiento de gadgets.
   - GanchoStrategy.js         -> Implementación de desplazamiento vertical.
   - BatarangStrategy.js       -> Implementación de ataque a distancia.
   - ICombatible.js / IGuardable.js -> Contratos de combate y persistencia.

2. CLASES DEL CONTROLADOR (src/controller/ - 5 controladores):
   - ControladorExploracion.js -> Caso de uso: Desplazamiento, salto y salas.
   - ControladorCombate.js     -> Caso de uso: Golpes, combos y contraataques.
   - ControladorSigilo.js      -> Caso de uso: Modo Detective y derribos.
   - ControladorMejoras.js     -> Caso de uso: Tienda WayneTech y atributos.
   - ControladorDebugCrud.js   -> Caso de uso: Gestión CRUD en vivo (F9).

3. CLASES ABSTRACTAS E INTERFACES (4 elementos explícitos):
   - Clase Abstracta 1: Personaje (src/model/Personaje.js)
   - Clase Abstracta 2: EntidadEscenario (src/model/EntidadEscenario.js)
   - Interfaz 1: ICombatible (src/model/ICombatible.js)
   - Interfaz 2: IGuardable (src/model/IGuardable.js)

4. PATRONES DE DISEÑO IMPLEMENTADOS (3 patrones):
   - Singleton: NucleoJuego (src/model/NucleoJuego.js) -> Instancia única del
     estado global de la partida, progreso de niveles y persistencia.
   - Factory Method: EnemigoFactory (src/model/EnemigoFactory.js) -> Creación
     desacoplada de matones y jefes (Guardia Jefe, Deadshot, Scarecrow/Croc,
     Deathstroke y Bane).
   - Strategy: GadgetStrategy, GanchoStrategy y BatarangStrategy
     (src/model/) -> Intercambio dinámico de habilidades en tiempo real.

5. VISTA Y MOTOR WEBGL (src/view/):
   - RenderizadorWebGL.js -> Renderizado 3D en Three.js, carga dinámica de
     modelos FBX animados, iluminación dinámica y HUD integrado.

------------------------------------------------------------------------
CONTROLES DEL JUEGO
------------------------------------------------------------------------
- [A / D] o [Flechas]: Moverse izquierda / derecha
- [Espacio]: Saltar
- [J]: Golpe / Derribo silencioso (desde zonas de sombra)
- [C]: Contraataque (cuando aparece el indicador azul sobre el enemigo)
- [E]: Usar Gadget equipado (Gancho o Batarang)
- [F]: Cambiar Gadget (Gancho <-> Batarang)
- [V]: Modo Detective
- [T]: Abrir / Cerrar Tienda de Mejoras WayneTech
- [P]: Pausar / Reanudar partida
- [F9]: Panel Debug CRUD (pruebas de entidades y cambio rápido de nivel)
