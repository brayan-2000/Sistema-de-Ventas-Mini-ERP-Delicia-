const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
});

const ventasService = require('./services/ventas.js');

function mostrarMenu() {
    console.log("\n\x1b[36m=== SISTEMA DELICIA ===\x1b[0m");
    console.log("\x1b[32m1. Registrar venta\x1b[0m");
    console.log("\x1b[33m2. Listar productos\x1b[0m");
    console.log("\x1b[36m3. Buscar producto\x1b[0m");
    console.log("\x1b[35m4. Ver carrito\x1b[0m");
    console.log("\x1b[34m5. Calcular total\x1b[0m");
    console.log("\x1b[37m6. Generar ticket\x1b[0m");
    console.log("\x1b[90m7. Reportes\x1b[0m");
    console.log("\x1b[31m8. Salir\x1b[0m");
}

function preguntar(mensaje) { // funcion que espera hasta que el usuario escriba algo
    return new Promise(resolve => {
        readline.question(mensaje, resolve);
    });
}

async function registrarVenta() { //Función asíncrona para registrar ventas
    console.log("\n--- REGISTRAR VENTA ---");
    
    while (true) { //Bucle infinito para permitir agregar múltiples productos
        const entrada = await preguntar("Producto (ID o nombre): ");
        const producto = ventasService.buscarProducto(entrada);
        
        if (!producto) {  // Si no encuentra el producto, muestra error y vuelve al inicio del bucle
            console.log("Producto no encontrado");
            continue;
        }
        
        const cantidadStr = await preguntar(`Cantidad de ${producto.nombre}: `); //Pide la cantidad y la convierte a número
        const cantidad = parseFloat(cantidadStr);
        
        if (isNaN(cantidad) || cantidad <= 0) {
            console.log("Cantidad inválida");
            continue;
        }
        
        ventasService.agregarAlCarrito(producto, cantidad);
        console.log(`${producto.nombre} agregado: ${cantidad} x S/${producto.precio.toFixed(2)}`);
        
        const continuar = await preguntar("¿Agregar otro? (s/n): ");
        if (continuar.toLowerCase() !== 's') break;
    }
}

async function buscarProducto() {  
    const nombre = await preguntar("Nombre del producto: ");
    const producto = ventasService.buscarProductoPorNombre(nombre);
    
    if (producto) {
        console.log(`Encontrado: ${producto.nombre} - S/${producto.precio.toFixed(2)} - ${producto.categoria}`);
    } else {
        console.log("No encontrado");
    }
}

async function gestionarCarrito() {
    console.log(ventasService.verCarrito()); //Muestra el contenido actual del carrito
    
    const opcion = await preguntar("¿Eliminar item (1), Vaciar (2) o Volver (3)? ");
    
    if (opcion === '1') {
        const entrada = await preguntar("ID o nombre a eliminar: ");
        const eliminado = ventasService.eliminarDelCarrito(entrada);
        console.log(eliminado ? `Eliminado: ${eliminado.nombre}` : "No encontrado");
    } else if (opcion === '2') {
        ventasService.vaciarCarrito();
        console.log("Carrito vaciado");
    }
}

async function main() { //Función principal que controla todo el programa
    console.log("¡Bienvenido a Delicia!");
    
    while (true) {
        mostrarMenu();
        const opcion = await preguntar("Seleccione opción: ");
        
        switch (opcion) {
            case '1':
                await registrarVenta();
                break;
            case '2':
                console.log(ventasService.listarProductos());
                break;
            case '3':
                await buscarProducto();
                break;
            case '4':
                console.log(ventasService.verCarrito());
                if (ventasService.getCarrito().length > 0) {
                    await gestionarCarrito();
                }
                break;
            case '5':
                const total = ventasService.calcularTotal();
                console.log(`\nSubtotal: S/${total.subtotal.toFixed(2)}`);
                console.log(`Descuento: S/${total.descuento.toFixed(2)}`);
                console.log(`IGV: S/${total.igv.toFixed(2)}`);
                console.log(`TOTAL: S/${total.total.toFixed(2)}`);
                break;
            case '6':
                console.log(ventasService.generarTicket());
                break;
            case '7':
                console.log(ventasService.generarReportes());
                break;
            case '8':
                console.log("¡Hasta pronto!");
                readline.close();
                return;
            default:
                console.log("Opción inválida");
        }
        
        await preguntar("Presione Enter para continuar...");//Después de cada operación, espera que el usuario presione Enter antes de continuar
    }
}

// Ejecutar
main();