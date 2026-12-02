import { EntidadEscenario } from "./EntidadEscenario.js";

export class ZonaSombra extends EntidadEscenario {
  constructor(x, ancho) {
    super(x, 1.0);
    this.ancho = ancho;
  }

  interactuar(batman) {
    return this.contiene(batman.posX) && batman.posY <= 1.2;
  }

  contiene(posX) {
    return Math.abs(posX - this.x) <= this.ancho / 2;
  }
}
