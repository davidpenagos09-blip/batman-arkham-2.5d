import { EntidadEscenario } from "./EntidadEscenario.js";

export class TokenWayneTech extends EntidadEscenario {
  constructor(id, x, y, valor = 1) {
    super(x, y);
    this.id = id;
    this.valor = valor;
    this.recolectado = false;
  }

  interactuar(batman) {
    if (!this.recolectado && Math.abs(batman.posX - this.x) < 1.1 && Math.abs(batman.posY - this.y) < 1.3) {
      this.recolectado = true;
      return this.valor;
    }
    return 0;
  }
}
