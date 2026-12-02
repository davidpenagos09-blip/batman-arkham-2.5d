import { ICombatible } from "./ICombatible.js";

export class Personaje extends ICombatible {
  constructor(identidad, saludMaxima, posX, posY) {
    super();
    if (new.target === Personaje) {
      throw new Error("Personaje es una clase abstracta y no puede instanciarse directamente.");
    }
    this.identidad = identidad;
    this.saludActual = saludMaxima;
    this.saludMaxima = saludMaxima;
    this.posX = posX;
    this.posY = posY;
    this.velY = 0;
    this.enSuelo = true;
    this.direccion = 1;
  }

  mover(deltaX, deltaY = 0) {
    this.posX += deltaX;
    this.posY += deltaY;
    if (deltaX > 0) this.direccion = 1;
    if (deltaX < 0) this.direccion = -1;
  }

  recibirDanio(cantidad = 10) {
    this.saludActual = Math.max(0, this.saludActual - cantidad);
    return this.saludActual;
  }

  curar(puntos) {
    this.saludActual = Math.min(this.saludMaxima, this.saludActual + puntos);
    return this.saludActual;
  }
}
