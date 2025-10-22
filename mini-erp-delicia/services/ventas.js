const productos = require('../data/productos.js');

let carrito = [];
let ventasRealizadas = [];

function buscarProducto(entrada) {
  return productos.find(p => 
    p.id === parseInt(entrada) || 
    p.nombre.toLowerCase() === entrada.toLowerCase()
  );
}

function agregarAlCarrito(producto, cantidad) {
  const itemExistente = carrito.find(item => item.id === producto.id);
  
  if (itemExistente) {
    itemExistente.cantidad += cantidad;
    itemExistente.subtotal = itemExistente.cantidad * itemExistente.precio;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: cantidad,
      subtotal: cantidad * producto.precio
    });
  }
  
  const ventaExistente = ventasRealizadas.find(v => v.id === producto.id);
  if (ventaExistente) {
    ventaExistente.cantidadVendida += cantidad;
  } else {
    ventasRealizadas.push({
      id: producto.id,
      nombre: producto.nombre,
      cantidadVendida: cantidad
    });
  }
}

function eliminarDelCarrito(entrada) {
  const index = carrito.findIndex(item => 
    item.id === parseInt(entrada) || 
    item.nombre.toLowerCase() === entrada.toLowerCase()
  );
  
  if (index !== -1) {
    return carrito.splice(index, 1)[0];
  }
  return null;
}

function vaciarCarrito() {
  carrito = [];
}

function calcularSubtotal() {
  return carrito.reduce((total, item) => total + item.subtotal, 0);
}

function calcularDescuento(subtotal) {
  if (subtotal >= 100) return subtotal * 0.15;
  if (subtotal >= 50) return subtotal * 0.10;
  if (subtotal >= 20) return subtotal * 0.05;
  return 0;
}

function calcularTotal() {
  const subtotal = calcularSubtotal();
  const descuento = calcularDescuento(subtotal);
  const baseImponible = subtotal - descuento;
  const igv = baseImponible * 0.18;
  const total = baseImponible + igv;
  
  return { subtotal, descuento, igv, total };
}

function generarTicket() {
  if (carrito.length === 0) return "El carrito está vacío";
  
  const calculos = calcularTotal();
  let ticket = "\n=== RESUMEN DE COMPRA ===\n";
  
  carrito.forEach(item => {
    ticket += `${item.nombre} - ${item.cantidad} x S/${item.precio.toFixed(2)} = S/${item.subtotal.toFixed(2)}\n`;
  });
  
  ticket += `\nSubtotal: S/${calculos.subtotal.toFixed(2)}`;
  ticket += `\nDescuento: S/${calculos.descuento.toFixed(2)}`;
  ticket += `\nIGV (18%): S/${calculos.igv.toFixed(2)}`;
  ticket += `\nTOTAL: S/${calculos.total.toFixed(2)}`;
  ticket += "\n¡Gracias por su compra!";
  
  return ticket;
}

function listarProductos() {
  let lista = "\n=== PRODUCTOS ===\n";
  productos.forEach(p => {
    lista += `ID: ${p.id} - ${p.nombre} - S/${p.precio.toFixed(2)}\n`;
  });
  return lista;
}

function buscarProductoPorNombre(nombre) {
  return productos.find(p => p.nombre.toLowerCase().includes(nombre.toLowerCase()));
}

function generarReportes() {
  let reportes = "\n=== REPORTES ===\n";
  
  reportes += "Productos más caros:\n";
  const masCaros = [...productos].sort((a, b) => b.precio - a.precio).slice(0, 3);
  masCaros.forEach((p, i) => reportes += `${i+1}. ${p.nombre} - S/${p.precio.toFixed(2)}\n`);
  
  reportes += "\nMás vendidos:\n";
  const masVendidos = [...ventasRealizadas].sort((a, b) => b.cantidadVendida - a.cantidadVendida).slice(0, 3);
  if (masVendidos.length > 0) {
    masVendidos.forEach((v, i) => reportes += `${i+1}. ${v.nombre} - ${v.cantidadVendida} unidades\n`);
  } else {
    reportes += "No hay ventas\n";
  }
  
  return reportes;
}

function verCarrito() {
  if (carrito.length === 0) return "Carrito vacío";
  
  let carritoStr = "\n=== CARRITO ===\n";
  carrito.forEach(item => {
    carritoStr += `${item.nombre} - ${item.cantidad} x S/${item.precio.toFixed(2)} = S/${item.subtotal.toFixed(2)}\n`;
  });
  carritoStr += `Subtotal: S/${calcularSubtotal().toFixed(2)}`;
  return carritoStr;
}

module.exports = {
  buscarProducto, agregarAlCarrito, eliminarDelCarrito, vaciarCarrito,
  calcularTotal, generarTicket, listarProductos, buscarProductoPorNombre,
  generarReportes, verCarrito, getCarrito: () => carrito
};