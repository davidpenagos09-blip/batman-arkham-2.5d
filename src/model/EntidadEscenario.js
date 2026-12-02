export class EntidadEscenario {
  constructor(x, y) {
    if (new.target === EntidadEscenario) {
      throw new Error("EntidadEscenario es una clase abstracta y no puede instanciarse directamente.");
    }
    this.x = x;
    this.y = y;
  }

  interactuar(personaje) {
    throw new Error("Método abstracto 'interactuar()' debe ser sobrescrito.");
  }
}
