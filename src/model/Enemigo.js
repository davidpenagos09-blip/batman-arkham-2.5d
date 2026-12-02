import { Personaje } from "./Personaje.js";

export class Enemigo extends Personaje {
  constructor(tipoEnemigo, posX, posY, id = Date.now() + Math.random(), opciones = {}) {
    super(tipoEnemigo, opciones.salud || (opciones.esJefe ? 160 : 75), posX, posY);
    this.id = id;
    this.tipoEnemigo = tipoEnemigo;
    this.esJefe = Boolean(opciones.esJefe);
    this.arquetipo = opciones.arquetipo || "MATON";
    this.danioAtaque = opciones.danio || (this.esJefe ? 16 : 10);
    this.rangoVision = opciones.rangoVision || (this.esJefe ? 9.5 : 6.2);
    this.velocidad = opciones.velocidad || (this.esJefe ? 0.062 : 0.05);
    this.estadoAlerta = "PATRULLANDO";
    this.tiempoAturdimiento = 0;

    this.origenX = posX;
    this.cooldownAtaque = 0;
    this.preparandoAtaque = 0;
    this.tokenSoltado = false;
  }

  patrullar() {
    this.estadoAlerta = "PATRULLANDO";
    this.mover(0.028 * this.direccion, 0);
    if (this.posX > this.origenX + 3.0) this.direccion = -1;
    if (this.posX < this.origenX - 3.0) this.direccion = 1;
  }

  alertar(batman) {
    this.estadoAlerta = "ALERTA";
    this.direccion = batman.posX >= this.posX ? 1 : -1;
  }

  golpearBatman(batman) {
    this.estadoAlerta = "ATACANDO";
    const alcance = this.esJefe ? 2.2 : 1.85;
    if (Math.abs(this.posX - batman.posX) <= alcance && Math.abs(this.posY - batman.posY) < 1.8) {
      batman.recibirDanio(this.danioAtaque);
    }
    this.cooldownAtaque = this.esJefe ? 52 : 65;
  }

  atacar(objetivos) {
    if (objetivos && objetivos[0]) this.golpearBatman(objetivos[0]);
  }

  actualizarIA(batman) {
    if (this.saludActual <= 0) return;
    if (this.cooldownAtaque > 0) this.cooldownAtaque--;

    if (this.tiempoAturdimiento > 0) {
      this.tiempoAturdimiento--;
      this.preparandoAtaque = 0;
      this.estadoAlerta = "ATURDIDO";
      return;
    }

    if (this.preparandoAtaque > 0) {
      this.preparandoAtaque--;
      this.estadoAlerta = "PREPARANDO_ATAQUE";
      this.direccion = batman.posX >= this.posX ? 1 : -1;
      if (this.preparandoAtaque === 0) this.golpearBatman(batman);
      return;
    }

    const dist = Math.abs(this.posX - batman.posX);
    const mismaAltura = Math.abs(this.posY - batman.posY) < 1.8;
    const rangoEfectivo = (batman.enSombras && !this.esJefe) ? this.rangoVision * 0.4 : this.rangoVision;
    const alcanceGolpe = this.esJefe ? 2.0 : 1.7;

    if (dist <= alcanceGolpe && mismaAltura) {
      if (this.cooldownAtaque <= 0) {
        this.preparandoAtaque = this.esJefe ? 44 : 54;
        this.estadoAlerta = "PREPARANDO_ATAQUE";
      } else {
        this.estadoAlerta = "ALERTA";
      }
    } else if (dist <= rangoEfectivo && mismaAltura) {
      this.estadoAlerta = "PERSIGUIENDO";
      this.mover(this.velocidad * (batman.posX > this.posX ? 1 : -1), 0);
    } else if (dist <= rangoEfectivo + 2.0 && mismaAltura && !batman.enSombras) {
      this.alertar(batman);
    } else {
      this.patrullar();
    }
  }
}
