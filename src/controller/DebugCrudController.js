import { EnemigoFactory } from "../model/EnemigoFactory.js";
import { TokenWayneTech } from "../model/TokenWayneTech.js";

export class DebugCrudController {
  constructor(nucleo) {
    this.nucleo = nucleo;
  }

  crearEnemigo() {
    const b = this.nucleo.batman;
    this.nucleo.escenario.enemigos.push(EnemigoFactory.crearEnemigo("MATON", b.posX + 4, 1));
  }

  crearFicha() {
    const b = this.nucleo.batman;
    this.nucleo.escenario.tokens.push(new TokenWayneTech(Date.now(), b.posX + 2.5, b.posY + 0.5, 2));
  }

  leerEstado() {
    return {
      sala: this.nucleo.escenario.idSala,
      puntosWayneTech: this.nucleo.puntosWayneTech,
      saludBatman: `${this.nucleo.batman.saludActual}/${this.nucleo.batman.saludMaxima}`,
      enemigosVivos: this.nucleo.escenario.enemigos.filter(e => e.saludActual > 0).length
    };
  }

  actualizarPuntos(cantidad = 5) {
    this.nucleo.puntosWayneTech += cantidad;
  }

  eliminarUltimoEnemigo() {
    this.nucleo.escenario.enemigos.pop();
  }
}
