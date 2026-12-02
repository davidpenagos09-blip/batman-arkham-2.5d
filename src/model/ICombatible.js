export class ICombatible {
  atacar(objetivos) {
    throw new Error("Método de interfaz 'atacar()' debe ser implementado.");
  }
  recibirDanio(cantidad) {
    throw new Error("Método de interfaz 'recibirDanio()' debe ser implementado.");
  }
}
