import { EntidadEscenario } from "./EntidadEscenario.js";

export class Plataforma extends EntidadEscenario {
  constructor(x, y, ancho, alto) {
    super(x, y);
    this.ancho = ancho;
    this.alto = alto;
  }

  interactuar(batman) {
    if (this.esPisable(batman.posX, batman.posY, batman.velY)) {
      batman.posY = this.y + 1.0;
      batman.velY = 0;
      batman.enSuelo = true;
      return true;
    }
    return false;
  }

  esPisable(posX, posY, velY) {
    const dentroX = Math.abs(posX - this.x) <= this.ancho / 2 + 0.15;
    const cercaY = posY >= this.y + 0.85 && posY <= this.y + 1.3 && velY <= 0;
    return dentroX && cercaY;
  }
}
