import { Enemigo } from "./Enemigo.js";

export class EnemigoFactory {
  static crearEnemigo(arquetipo, posX, posY, id = Date.now() + Math.random()) {
    const configuraciones = {
      MATON: { nombre: "Matón de Arkham", esJefe: false, salud: 75, danio: 10, velocidad: 0.05 },
      GUARDIA_JEFE: { nombre: "MINI-JEFE: Jefe de Guardia", esJefe: true, salud: 120, danio: 11, velocidad: 0.052 },
      DEADSHOT: { nombre: "MINI-JEFE: Deadshot", esJefe: true, salud: 155, danio: 14, rangoVision: 10.5, velocidad: 0.06 },
      CROC: { nombre: "MINI-JEFE: Killer Croc", esJefe: true, salud: 200, danio: 18, velocidad: 0.056 },
      DEATHSTROKE: { nombre: "MINI-JEFE: Deathstroke", esJefe: true, salud: 215, danio: 19, velocidad: 0.075 },
      BANE: { nombre: "VILLANO FINAL: BANE", esJefe: true, salud: 280, danio: 23, rangoVision: 12.0, velocidad: 0.072 }
    };

    const cfg = configuraciones[arquetipo] || configuraciones.MATON;
    return new Enemigo(cfg.nombre, posX, posY, id, {
      esJefe: cfg.esJefe,
      arquetipo,
      salud: cfg.salud,
      danio: cfg.danio,
      rangoVision: cfg.rangoVision,
      velocidad: cfg.velocidad
    });
  }
}
