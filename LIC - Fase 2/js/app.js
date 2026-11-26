//Datos utilizados de prueba, basados en el enunciado de la Fase 2
const usuarioInicial = {
  nombre: "Ash Ketchum",
  pin: "1234",
  cuenta: "0987654321",
  saldo: 500.00,
  transacciones: []
};
 //Crea el usuario 
function iniciodeUsuario() {
  const usuarioGuardado = localStorage.getItem("usuario");

  if (usuarioGuardado === null) {
    localStorage.setItem("usuario", JSON.stringify(usuarioInicial));
  }
}

iniciodeUsuario();

// Las pantallas se encuentran protegidas, si no se pasó por el Login regresa a index.html, y al momento de llegar al Login se cierra la sesión.
function verificarSesion() {
  const esPantallaLogin = document.getElementById("btnIngresar");

  if (esPantallaLogin) {
    sessionStorage.removeItem("sesionActiva");
  } else if (sessionStorage.getItem("sesionActiva") !== "true") {
    window.location.href = "index.html";
  }
}
verificarSesion();

//Validación con ValidateJS que el PIN tenga los 4 digítos numéricos.
function verificarPin(pin) {
  const reglas = {
    pin: {
      presence: { allowEmpty: false, message: "es de manera obligatoria" },
      length: { is: 4, message: "debe de tener solamente 4 digítos" },
      numericality: { onlyInteger: true, message: "solamente se aceptan números" }
    }
  };
  return validate({ pin: pin }, reglas);
}

//Controlar el formulario de ingreso: valida el usuario y el PIN guardados
function gestionarLogin() {
  const usuarioDigitado = document.getElementById("usuarioInput").value.trim();
  const pinDigitado = document.getElementById("pinInput").value;
  const errores = verificarPin(pinDigitado);

  if (usuarioDigitado === "") {
    swal("Usuario requerido", "Debes escribir el nombre de usuario", "error");
    return;
  }

  if (errores) {
    swal("El PIN ingresado es inválido", errores.pin.join("\n"), "error");
    return;
  }

  const usuario = JSON.parse(localStorage.getItem("usuario"));

  if (usuarioDigitado.toLowerCase() === usuario.nombre.toLowerCase() && pinDigitado === usuario.pin) {
    sessionStorage.setItem("sesionActiva", "true");
    window.location.href = "operaciones.html";
  } else {
    swal("Acceso denegado", "El usuario o PIN ingresado no es correcto", "error");
  }
}

//Conexión de botón Ingresar del Login
const formularioLogin = document.getElementById("loginForm");
if (formularioLogin) {
  formularioLogin.addEventListener("submit", function (evento) {
    evento.preventDefault();
    gestionarLogin();
  });
}

//Se muestra el nombre y la cuenta reales del usuario
function visualizarDatosdelUsuario() {
  const nombredeUsuario = document.getElementById("nombredeUsuario");
  const cuentadeUsuario = document.getElementById("cuentadeUsuario");

  if (nombredeUsuario && cuentadeUsuario) {
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    nombredeUsuario.textContent = usuario.nombre;
    cuentadeUsuario.textContent = "Cuenta N.° " + usuario.cuenta;
  }
}

visualizarDatosdelUsuario();

// Muestra los nombres y cuentas reales en depósito y retiro.
function visualizarDatosdelFormulario() {
  const nombreCliente = document.getElementById("nombreCliente");
  const numCuenta = document.getElementById("numCuenta");

  if (nombreCliente && numCuenta) {
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    nombreCliente.textContent = usuario.nombre;
    numCuenta.textContent = "Cuenta N.° " + usuario.cuenta;
  }
}
visualizarDatosdelFormulario();

// Guarda las transacciones, actualiza el saldo que se tiene y prepara el respectivo comprobante
function procesarlaTransaccion(tipo, monto, descripcion) {
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  if (tipo !== "Depósito" && monto > usuario.saldo) {
    swal("Fondos insuficientes", "El saldo es insuficiente para poder realizar esta operación", "error");
    return;
  }

  if (tipo === "Depósito") {
    usuario.saldo += monto;
  } else {
    usuario.saldo -= monto;
  }

  const ahora = new Date();
  const transaccion = {
    fecha: ahora.toLocaleDateString(),
    hora: ahora.toLocaleTimeString(),
    tipo: tipo,
    descripcion: descripcion,
    monto: monto
  };

  usuario.transacciones.push(transaccion);
  localStorage.setItem("usuario", JSON.stringify(usuario));

  const comprobante = {
    nombre: usuario.nombre,
    tipoCuenta: "Cuenta de Ahorros",
    cuenta: usuario.cuenta,
    operacion: tipo,
    fecha: transaccion.fecha,
    hora: transaccion.hora,
    monto: monto
  };
  localStorage.setItem("ultimaTransaccion", JSON.stringify(comprobante));

  window.location.href = "confirmar.html";
}

// Botón de confirmación de Depósito
const btnConfirmarDeposito = document.getElementById("btnConfirmarDeposito");
if (btnConfirmarDeposito) {
  btnConfirmarDeposito.addEventListener("click", function () {
    const montoDep = document.getElementById("montoDep").value;

    const reglas = {
      monto: {
        presence: { allowEmpty: false, message: "es obligatorio" },
        numericality: { greaterThan: 0, message: "debe ser un número mayor a 0" }
      }
    };
    const errores = validate({ monto: montoDep }, reglas);

    if (errores) {
      swal("Monto inválido", errores.monto.join("\n"), "error");
      return;
    }

    procesarlaTransaccion("Depósito", parseFloat(montoDep), "Depósito en efectivo");
  });
}

// Pantalla de confirmación: muestra los datos de la última transacción realizada
function visualizarComprobante() {
  const nomComprobante = document.getElementById("nomdeComprobante");

  if (nomComprobante && localStorage.getItem("ultimaTransaccion")) {
    const datos = JSON.parse(localStorage.getItem("ultimaTransaccion"));
    document.getElementById("nomdeComprobante").textContent = datos.nombre;
    document.getElementById("tipodecuentaComprobante").textContent = datos.tipoCuenta;
    document.getElementById("cuentadeComprobante").textContent = datos.cuenta;
    document.getElementById("operaciondeComprobante").textContent = datos.operacion;
    document.getElementById("fechadeComprobante").textContent = datos.fecha;
    document.getElementById("horadeComprobante").textContent = datos.hora;
    document.getElementById("montodeComprobante").textContent = "$" + datos.monto.toFixed(2);
  }
}
visualizarComprobante();

//Se genera y se descarga el comprobante de la transacción en formato PDF utilizando jsPDF
function descargarComprobantePDF() {
  const guardado = localStorage.getItem("ultimaTransaccion");
  if (!guardado) {
    swal("Sin comprobante", "Aún no hay ninguna transacción para descargar", "info");
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const datos = JSON.parse(guardado);

  doc.setFont("helvetica", "bold");
  doc.text("Pokémon Bank - Comprobante", 20, 20);
  doc.setFont("helvetica", "normal");
  doc.text("Nombre: " + datos.nombre, 20, 35);
  doc.text("Cuenta: " + datos.cuenta, 20, 45);
  doc.text("Operación: " + datos.operacion, 20, 55);
  doc.text("Fecha: " + datos.fecha + "  Hora: " + datos.hora, 20, 65);
  doc.text("Monto: $" + datos.monto.toFixed(2), 20, 75);

  doc.save("Comprobante_" + datos.operacion + ".pdf");
}

//Se realiza la conexión del botón de descarga con la función descargarComprobantePDF
const btnExportarPDF = document.getElementById("btnExportarPDF");
if (btnExportarPDF) {
  btnExportarPDF.addEventListener("click", descargarComprobantePDF);
}

//Valida el monto y procesa la transacción restando así el saldo
const btnConfirmarRetiro = document.getElementById("btnConfirmarRetiro");
if (btnConfirmarRetiro) {
  btnConfirmarRetiro.addEventListener("click", function () {
    const montoRet = document.getElementById("montoDep").value;

    const reglas = {
      monto: {
        presence: { allowEmpty: false, message: "es obligatorio" },
        numericality: { greaterThan: 0, message: "debe ser un número mayor a 0" }
      }
    };
    const errores = validate({ monto: montoRet }, reglas);

    if (errores) {
      swal("El monto ingresado es inválido", errores.monto.join("\n"), "error");
      return;
    }

    procesarlaTransaccion("Retiro", parseFloat(montoRet), "Retiro en cajero");
  });
}

//Se visualiza el saldo real con fecha y hora actual
function visualizarSaldo() {
  const saldoElemento = document.getElementById("Saldo");

  if (saldoElemento) {
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    const ahora = new Date();

    saldoElemento.textContent = "Saldo: $" + usuario.saldo.toFixed(2);
    document.getElementById("fechadeSaldo").textContent = "Fecha: " + ahora.toLocaleDateString();
    document.getElementById("horadeSaldo").textContent = "Hora: " + ahora.toLocaleTimeString();
  }
}
visualizarSaldo();

//Botón de confirmar los pagos de servicios, en este caso se valida el servicios a pagar, el NPE y el monto a pagar
//Procesa la respectiva transacción
const btnConfirmarPago = document.getElementById("btnConfirmarPago");
if (btnConfirmarPago) {
  btnConfirmarPago.addEventListener("click", function () {
    const servicio = document.getElementById("opServicios").value;
    const npe = document.getElementById("numNPE").value;
    const monto = document.getElementById("montoServicio").value;

    const reglas = {
      servicio: { presence: { allowEmpty: false, message: "debes seleccionar un servicio" } },
      npe: { presence: { allowEmpty: false, message: "es obligatorio" } },
      monto: {
        presence: { allowEmpty: false, message: "es obligatorio" },
        numericality: { greaterThan: 0, message: "debe ser un número mayor a 0" }
      }
    };
    const errores = validate({ servicio: servicio, npe: npe, monto: monto }, reglas);

    if (errores) {
      const mensajes = Object.values(errores).flat().join("\n");
      swal("Datos inválidos", mensajes, "error");
      return;
    }

    procesarlaTransaccion("Pago de Servicio", parseFloat(monto), "Pago de " + servicio + " (NPE: " + npe + ")");
  });
}

//Se genera la tabla del historial desde las transacciones guardadas
function visualizarHistorial() {
  const tabla = document.getElementById("tabladeMovimientos");

  if (tabla) {
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    tabla.innerHTML = "";

    if (usuario.transacciones.length === 0) {
      tabla.innerHTML = "<tr><td colspan='4' class='text-center'>Aún no hay transacciones</td></tr>";
      return;
    }

    usuario.transacciones.forEach(function (t) {
      const fila = document.createElement("tr");

      let claseBadge = "badge-secondary";
      let signo = "-";
      if (t.tipo === "Depósito") {
        claseBadge = "badge-success";
        signo = "+";
      } else if (t.tipo === "Retiro") {
        claseBadge = "badge-warning";
      }

      fila.innerHTML =
        "<td>" + t.fecha + "</td>" +
        "<td><span class='badge " + claseBadge + "'>" + t.tipo + "</span></td>" +
        "<td>" + t.descripcion + "</td>" +
        "<td class='text-right'>" + signo + "$" + t.monto.toFixed(2) + "</td>";

      tabla.appendChild(fila);
    });
  }
}
visualizarHistorial();

//Se muestra el gráfico de pastel de Análisis de las transacciones de cada tipo
function visualizarGraficodeTransacciones() {
  const canvas = document.getElementById("graficodeTransacciones");

  if (canvas) {
    const usuario = JSON.parse(localStorage.getItem("usuario"));

    const depositos = usuario.transacciones.filter(function (t) { return t.tipo === "Depósito"; }).length;
    const retiros = usuario.transacciones.filter(function (t) { return t.tipo === "Retiro"; }).length;
    const pagos = usuario.transacciones.filter(function (t) { return t.tipo === "Pago de Servicio"; }).length;

    const ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "pie",
      data: {
        labels: ["Depósitos", "Retiros", "Pago de Servicios"],
        datasets: [{
          data: [depositos, retiros, pagos],
          backgroundColor: ["#2A75BB", "#FFCB05", "#1D1D1D"]
        }]
      },
      options: {
        responsive: false,
        plugins: {
          title: { display: true, text: "Análisis de Transacciones Realizadas" }
        }
      }
    });
  }
}
visualizarGraficodeTransacciones();