import { Plataforma } from "./Plataforma.js";
import { ZonaSombra } from "./ZonaSombra.js";
import { TokenWayneTech } from "./TokenWayneTech.js";
import { EnemigoFactory } from "./EnemigoFactory.js";

export class Escenario {
  constructor(idSala, nombreZona, anchoNivel = 44, altoNivel = 16) {
    this.idSala = idSala;
    this.nombreZona = nombreZona;
    this.estaBloqueada = true;
    this.anchoNivel = anchoNivel;
    this.altoNivel = altoNivel;
    this.totalSalas = 5;

    this.plataformas = [];
    this.zonasSombra = [];
    this.tokens = [];
    this.enemigos = [];
    this.posTerminalTiendaX = 14.5;
  }

  cargarMapa(numeroSala = 1) {
    this.idSala = `SALA-0${numeroSala}`;
    this.estaBloqueada = true;

    const mapas = {
      1: {
        zona: "Nivel 1 (Tutorial): Acceso a Arkham",
        plats: [new Plataforma(-5, 3.1, 5.2, 0.4), new Plataforma(3, 3.3, 5.2, 0.4)],
        sombras: [new ZonaSombra(-8.5, 3.0), new ZonaSombra(6.5, 3.0)]
      },
      2: {
        zona: "Nivel 2: Pabellón de Máxima Seguridad",
        plats: [new Plataforma(-7, 3.3, 5.0, 0.4), new Plataforma(0, 4.9, 4.8, 0.4), new Plataforma(7, 3.5, 5.0, 0.4)],
        sombras: [new ZonaSombra(-10, 2.8), new ZonaSombra(3.5, 2.8)]
      },
      3: {
        zona: "Nivel 3: Cloacas Subterráneas",
        plats: [new Plataforma(-8, 3.4, 4.8, 0.4), new Plataforma(-1, 5.1, 4.5, 0.4), new Plataforma(6, 3.6, 4.8, 0.4), new Plataforma(11, 5.2, 4.2, 0.4)],
        sombras: [new ZonaSombra(-4.5, 2.8), new ZonaSombra(8.5, 2.8)]
      },
      4: {
        zona: "Nivel 4: Ala de Combate Táctico",
        plats: [new Plataforma(-7, 3.5, 4.8, 0.4), new Plataforma(0, 5.2, 5.0, 0.4), new Plataforma(7, 3.5, 4.8, 0.4)],
        sombras: [new ZonaSombra(-11, 2.8), new ZonaSombra(0, 2.8)]
      },
      5: {
        zona: "Nivel 5 (FINAL): Azotea Torre Wayne",
        plats: [new Plataforma(-7, 3.5, 5.0, 0.4), new Plataforma(0, 5.3, 5.5, 0.4), new Plataforma(7, 3.5, 5.0, 0.4)],
        sombras: [new ZonaSombra(-11, 2.8)]
      }
    };

    const m = mapas[numeroSala] || mapas[1];
    this.nombreZona = m.zona;
    this.plataformas = m.plats;
    this.zonasSombra = m.sombras;
  }

  generarEntidades(numeroSala = 1) {
    if (numeroSala === 1) {
      this.enemigos = [
        EnemigoFactory.crearEnemigo("MATON", 1, 1, 101),
        EnemigoFactory.crearEnemigo("GUARDIA_JEFE", 10, 1, 102)
      ];
      this.tokens = [new TokenWayneTech(10, -5, 4.1, 2), new TokenWayneTech(11, 3, 4.3, 2)];
    } else if (numeroSala === 2) {
      this.enemigos = [
        EnemigoFactory.crearEnemigo("MATON", -2, 1, 201),
        EnemigoFactory.crearEnemigo("DEADSHOT", 10, 1, 202)
      ];
      this.tokens = [new TokenWayneTech(20, -7, 4.3, 2), new TokenWayneTech(21, 0, 5.9, 2), new TokenWayneTech(22, 7, 4.5, 2)];
    } else if (numeroSala === 3) {
      this.enemigos = [
        EnemigoFactory.crearEnemigo("MATON", -3, 1, 301),
        EnemigoFactory.crearEnemigo("MATON", 4, 1, 302),
        EnemigoFactory.crearEnemigo("CROC", 11, 1, 303)
      ];
      this.tokens = [new TokenWayneTech(30, -8, 4.4, 2), new TokenWayneTech(31, -1, 6.1, 3), new TokenWayneTech(32, 11, 6.2, 2)];
    } else if (numeroSala === 4) {
      this.enemigos = [
        EnemigoFactory.crearEnemigo("MATON", -3, 1, 401),
        EnemigoFactory.crearEnemigo("MATON", 4, 1, 402),
        EnemigoFactory.crearEnemigo("DEATHSTROKE", 11, 1, 403)
      ];
      this.tokens = [new TokenWayneTech(40, -7, 4.5, 2), new TokenWayneTech(41, 0, 6.2, 3), new TokenWayneTech(42, 7, 4.5, 2)];
    } else {
      this.enemigos = [
        EnemigoFactory.crearEnemigo("MATON", -1, 1, 501),
        EnemigoFactory.crearEnemigo("BANE", 10, 1, 502)
      ];
      this.tokens = [new TokenWayneTech(50, -7, 4.5, 3), new TokenWayneTech(51, 0, 6.3, 3), new TokenWayneTech(52, 7, 4.5, 3)];
    }
  }

  desbloquearPuerta() {
    if (this.enemigos.filter(e => e.saludActual > 0).length === 0) {
      this.estaBloqueada = false;
    }
    return !this.estaBloqueada;
  }
}
