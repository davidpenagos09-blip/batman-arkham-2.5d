export class IGuardable {
  guardarEstado() {
    throw new Error("Método de interfaz 'guardarEstado()' debe ser implementado.");
  }
  cargarEstado() {
    throw new Error("Método de interfaz 'cargarEstado()' debe ser implementado.");
  }
}
