import { IGuardable } from "./IGuardable.js";
import { TokenWayneTech } from "./TokenWayneTech.js";

export class NucleoJuego extends IGuardable {
  static instancia = null;

  constructor(escenario, batman, tokensIniciales = 3) {
    super();
    if (NucleoJuego.instancia) {
      return NucleoJuego.instancia;
    }
    this.estadoPartida = "EN_CURSO";
    this.tiempoJugado = 0;
    this.salaActual = 1;
    this.puntosWayneTech = tokensIniciales;
    this.juegoPausado = false;

    this.escenario = escenario;
    this.batman = batman;
    this.gravedad = -0.012;
    NucleoJuego.instancia = this;
  }

  static obtenerInstancia(escenario, batman, tokensIniciales) {
    if (!NucleoJuego.instancia) {
      NucleoJuego.instancia = new NucleoJuego(escenario, batman, tokensIniciales);
    }
    return NucleoJuego.instancia;
  }

  iniciarBucle(callbackRender) {
    const step = () => {
      requestAnimationFrame(step);
      if (!this.juegoPausado) {
        this.tiempoJugado += 1 / 60;
        this.actualizarFisicas();
      }
      if (callbackRender) callbackRender();
    };
    step();
  }

  actualizarFisicas() {
    if (this.estadoPartida !== "EN_CURSO") return;
    const b = this.batman;

    b.enSombras = this.escenario.zonasSombra.some(z => z.interactuar(b));

    if (b.usandoGancho) {
      if (b.faseGancho === "DISPARANDO") {
        b.progresoCable += 0.16;
        if (b.progresoCable >= 1) {
          b.progresoCable = 1;
          b.faseGancho = "SUBIENDO";
          b.velY = 0.28;
        }
      } else if (b.faseGancho === "SUBIENDO") {
        b.posX += (b.destinoGanchoX - b.posX) * 0.18;
        b.posY += b.velY;
        if (b.posY >= b.destinoGanchoY || b.posY > 12) {
          b.posX = b.destinoGanchoX;
          b.posY = Math.min(b.destinoGanchoY, 10);
          b.velY = 0;
          b.enSuelo = true;
          b.usandoGancho = false;
          b.faseGancho = "INACTIVO";
        }
      }
    } else {
      b.posY += b.velY;
      if (!b.enSuelo) b.velY += this.gravedad;

      let sobrePlataforma = false;
      for (let plat of this.escenario.plataformas) {
        if (plat.interactuar(b)) {
          sobrePlataforma = true;
          break;
        }
      }

      if (!sobrePlataforma) {
        if (b.posY <= 1.0) {
          b.posY = 1.0;
          b.velY = 0;
          b.enSuelo = true;
        } else {
          b.enSuelo = false;
        }
      }
    }

    b.posX = Math.max(-18, Math.min(18, b.posX));

    for (let token of this.escenario.tokens) {
      this.puntosWayneTech += token.interactuar(b);
    }

    for (let enemigo of this.escenario.enemigos) {
      if (enemigo.saludActual > 0) {
        enemigo.actualizarIA(b);
      } else if (!enemigo.tokenSoltado) {
        enemigo.tokenSoltado = true;
        this.escenario.tokens.push(new TokenWayneTech(Date.now(), enemigo.posX, 1.3, enemigo.esJefe ? 4 : 2));
      }
    }

    this.escenario.desbloquearPuerta();

    if (b.saludActual <= 0) {
      this.estadoPartida = "DERROTA";
    } else if (!this.escenario.estaBloqueada && b.posX >= 16.5) {
      if (this.salaActual < this.escenario.totalSalas) {
        this.cambiarSala();
      } else {
        this.estadoPartida = "VICTORIA";
      }
    }
  }

  guardarEstado() {
    const datos = {
      salaActual: this.salaActual,
      puntosWayneTech: this.puntosWayneTech,
      nivelArmadura: this.batman.nivelArmadura,
      danioBase: this.batman.danioBase,
      energiaPlaneo: this.batman.energiaPlaneo,
      saludMaxima: this.batman.saludMaxima,
      fecha: new Date().toISOString()
    };
    localStorage.setItem("batman_arkham_checkpoint", JSON.stringify(datos));
    return datos;
  }

  cargarEstado() {
    return JSON.parse(localStorage.getItem("batman_arkham_checkpoint") || "null");
  }

  guardarProgreso() {
    return this.guardarEstado();
  }

  cambiarSala() {
    this.salaActual++;
    this.escenario.cargarMapa(this.salaActual);
    this.escenario.generarEntidades(this.salaActual);
    this.batman.posX = -15;
    this.batman.posY = 1.0;
    this.batman.usandoGancho = false;
    this.batman.faseGancho = "INACTIVO";
    this.batman.enSuelo = true;
    this.batman.curar(30);
    this.guardarProgreso();
  }
}
