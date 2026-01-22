let inventario = JSON.parse(localStorage.getItem('sig_v5_inv')) || [];
let proveedores = JSON.parse(localStorage.getItem('sig_v5_prov')) || [];
let grafico;

function mostrarSeccion(id) {
    document.querySelectorAll('.seccion-app').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
    document.querySelectorAll('.sidebar a').forEach(a => a.classList.remove('active'));
    event.currentTarget.classList.add('active');
    actualizarInterfaz();
}

function actualizarInterfaz() {
    // RENDER INVENTARIO
    const tbodyInv = document.querySelector('#tablaInventario tbody');
    tbodyInv.innerHTML = '';
    let totalGlobal = 0;
    
    inventario.forEach((item, index) => {
        const subtotal = item.cantidad * item.precio;
        totalGlobal += subtotal;
        tbodyInv.innerHTML += `
            <tr>
                <td><strong>${item.nombre}</strong></td>
                <td>${item.cantidad}</td>
                <td>$${item.precio}</td>
                <td>$${subtotal.toLocaleString()}</td>
                <td>
                    <button class="btn-action buy" onclick="modificarStock(${index}, 'sumar')">➕</button>
                    <button class="btn-action sell" onclick="modificarStock(${index}, 'restar')">➖</button>
                    <button class="btn-action delete" onclick="eliminarItem(inventario, ${index}, 'sig_v5_inv')">🗑️</button>
                </td>
            </tr>`;
    });
    document.getElementById('valorTotal').innerText = `$${totalGlobal.toLocaleString()}`;

    // RENDER PROVEEDORES
    const tbodyProv = document.querySelector('#tablaProveedores tbody');
    tbodyProv.innerHTML = '';
    proveedores.forEach((p, index) => {
        tbodyProv.innerHTML += `
            <tr>
                <td><strong>${p.nombre}</strong></td>
                <td><small>📞 ${p.tel}<br>📧 ${p.correo}</small></td>
                <td>${p.dir}</td>
                <td>
                    <button class="btn-action edit" onclick="prepararEdicionProv(${index})">✏️</button>
                    <button class="btn-action delete" onclick="eliminarItem(proveedores, ${index}, 'sig_v5_prov')">🗑️</button>
                </td>
            </tr>`;
    });

    // ALERTAS Y GRÁFICO
    const listaAlertas = document.getElementById('listaAlertas');
    listaAlertas.innerHTML = '';
    inventario.filter(i => i.cantidad < 6).forEach(i => {
        listaAlertas.innerHTML += `<div class="alerta-roja">⚠️ STOCK CRÍTICO: ${i.nombre} (${i.cantidad} unidades)</div>`;
    });

    localStorage.setItem('sig_v5_inv', JSON.stringify(inventario));
    localStorage.setItem('sig_v5_prov', JSON.stringify(proveedores));
    dibujarGrafico();
}

// --- GESTIÓN PROVEEDORES (EDITAR / GUARDAR) ---
function guardarProveedor() {
    const id = parseInt(document.getElementById('idEditando').value);
    const nuevoProv = {
        nombre: document.getElementById('provNombre').value,
        tel: document.getElementById('provTel').value,
        correo: document.getElementById('provCorreo').value,
        dir: document.getElementById('provDir').value
    };

    if(!nuevoProv.nombre) return alert("Nombre obligatorio");

    if(id === -1) {
        proveedores.push(nuevoProv);
    } else {
        proveedores[id] = nuevoProv;
        cancelarEdicion();
    }
    limpiarFormProv();
    actualizarInterfaz();
}

function prepararEdicionProv(index) {
    const p = proveedores[index];
    document.getElementById('provNombre').value = p.nombre;
    document.getElementById('provTel').value = p.tel;
    document.getElementById('provCorreo').value = p.correo;
    document.getElementById('provDir').value = p.dir;
    document.getElementById('idEditando').value = index;
    
    document.getElementById('tituloProv').innerText = "✏️ Editando Proveedor";
    document.getElementById('btnGuardarProv').innerText = "Actualizar Datos";
    document.getElementById('btnCancelarProv').style.display = "inline-block";
    window.scrollTo(0,0);
}

function cancelarEdicion() {
    document.getElementById('idEditando').value = "-1";
    document.getElementById('tituloProv').innerText = "➕ Nuevo Proveedor";
    document.getElementById('btnGuardarProv').innerText = "Guardar Proveedor";
    document.getElementById('btnCancelarProv').style.display = "none";
    limpiarFormProv();
}

function limpiarFormProv() {
    ['provNombre', 'provTel', 'provCorreo', 'provDir'].forEach(i => document.getElementById(i).value = '');
}

// --- GRÁFICO CON LÓGICA DE COLOR ---
function dibujarGrafico() {
    const ctx = document.getElementById('inventarioChart').getContext('2d');
    if (grafico) grafico.destroy();

    // Creamos un array de colores basado en la cantidad
    const colores = inventario.map(item => item.cantidad < 6 ? '#e74c3c' : '#1abc9c');

    grafico = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: inventario.map(i => i.nombre),
            datasets: [{
                label: 'Cantidad en Stock',
                data: inventario.map(i => i.cantidad),
                backgroundColor: colores, // Aplicamos el array de colores dinámicos
                borderColor: '#2c3e50',
                borderWidth: 1
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } }
        }
    });
}

// --- FUNCIONES COMUNES ---
function eliminarItem(lista, index, key) {
    if(confirm("¿Seguro de eliminar?")) {
        lista.splice(index, 1);
        actualizarInterfaz();
    }
}

function modificarStock(index, op) {
    let cant = parseInt(prompt("Cantidad:", "0"));
    if(isNaN(cant) || cant <= 0) return;
    if(op === 'sumar') inventario[index].cantidad += cant;
    else if(inventario[index].cantidad >= cant) inventario[index].cantidad -= cant;
    else alert("Stock insuficiente");
    actualizarInterfaz();
}

function agregarProducto() {
    const n = document.getElementById('nombreProd').value;
    const c = parseInt(document.getElementById('cantidadProd').value);
    const p = parseFloat(document.getElementById('precioProd').value);
    if(n && !isNaN(c)) {
        inventario.push({ nombre: n, cantidad: c, precio: p });
        document.getElementById('nombreProd').value = '';
        actualizarInterfaz();
    }
}

actualizarInterfaz();