/* =========================================================
   MercadoGlobal S.A.S — Lógica del sitio (versión 2.0)
   Catálogo dinámico, filtros, búsqueda, detalle, favoritos,
   carrito con cupón, proceso de pago, formulario y tablero Kanban
   ========================================================= */

// ---------- Datos ----------
const CATEGORIAS = [
  { id: "todas",      nombre: "Todas",       icono: "bi-grid" },
  { id: "tecnologia", nombre: "Tecnología",  icono: "bi-laptop" },
  { id: "hogar",      nombre: "Hogar",       icono: "bi-house-heart" },
  { id: "moda",       nombre: "Moda",        icono: "bi-bag-heart" },
  { id: "deportes",   nombre: "Deportes",    icono: "bi-bicycle" },
  { id: "belleza",    nombre: "Belleza",     icono: "bi-stars" },
  { id: "mercado",    nombre: "Mercado",     icono: "bi-basket" }
];

const PRODUCTOS = [
  { id: 1,  nombre: "Portátil 14\" Ryzen 5, 16 GB RAM", categoria: "tecnologia", precio: 2399000, antes: 2799000, icono: "bi-laptop",          estrellas: 5, etiqueta: "-14%", descripcion: "Portátil liviano para estudio y trabajo, con pantalla Full HD y batería para toda la jornada.", dato: "Garantía de 12 meses" },
  { id: 2,  nombre: "Audífonos inalámbricos con cancelación de ruido", categoria: "tecnologia", precio: 289000, icono: "bi-headphones", estrellas: 4, descripcion: "Sonido envolvente y cancelación activa de ruido; hasta 30 horas de batería con una carga.", dato: "Conexión Bluetooth 5.3" },
  { id: 3,  nombre: "Celular 128 GB, cámara 50 MP", categoria: "tecnologia", precio: 899000, antes: 999000, icono: "bi-phone", estrellas: 4, etiqueta: "Oferta", descripcion: "Pantalla de 6,6 pulgadas, cámara principal de 50 MP y batería de 5.000 mAh.", dato: "Incluye cargador" },
  { id: 4,  nombre: "Olla arrocera eléctrica 1,8 L", categoria: "hogar", precio: 129000, icono: "bi-cup-hot", estrellas: 5, descripcion: "Cocina hasta 10 porciones de arroz y lo mantiene caliente de forma automática.", dato: "Olla interna antiadherente" },
  { id: 5,  nombre: "Juego de sábanas doble, 100% algodón", categoria: "hogar", precio: 99000, icono: "bi-moon-stars", estrellas: 4, descripcion: "Juego de sábana, sábana ajustable y dos fundas, tejido suave y fresco.", dato: "Cama doble 140 × 190 cm" },
  { id: 6,  nombre: "Lámpara LED de escritorio recargable", categoria: "hogar", precio: 64900, icono: "bi-lamp", estrellas: 4, etiqueta: "Nuevo", descripcion: "Tres niveles de luz y brazo flexible; se recarga por USB y dura hasta 8 horas.", dato: "Ideal para estudiar" },
  { id: 7,  nombre: "Chaqueta impermeable unisex", categoria: "moda", precio: 189000, antes: 229000, icono: "bi-cloud-drizzle", estrellas: 4, etiqueta: "-17%", descripcion: "Chaqueta liviana que repele el agua, con capota y bolsillos con cremallera.", dato: "Tallas S a XL" },
  { id: 8,  nombre: "Morral antirrobo para portátil", categoria: "moda", precio: 139000, icono: "bi-backpack", estrellas: 5, descripcion: "Cremalleras ocultas, puerto USB y compartimento acolchado para portátiles de hasta 15,6 pulgadas.", dato: "Material resistente al agua" },
  { id: 9,  nombre: "Bicicleta urbana rin 26", categoria: "deportes", precio: 1150000, icono: "bi-bicycle", estrellas: 5, descripcion: "Marco de acero, 7 cambios y canasta delantera para moverse por la ciudad.", dato: "Se entrega armada" },
  { id: 10, nombre: "Tapete de yoga antideslizante", categoria: "deportes", precio: 59900, icono: "bi-activity", estrellas: 4, descripcion: "Superficie antideslizante de 6 mm, con correa para transportarlo.", dato: "Medidas 183 × 61 cm" },
  { id: 11, nombre: "Kit de cuidado facial (3 productos)", categoria: "belleza", precio: 84900, icono: "bi-droplet-half", estrellas: 4, etiqueta: "Nuevo", descripcion: "Limpiador, tónico e hidratante para todo tipo de piel.", dato: "Sin parabenos" },
  { id: 12, nombre: "Café de origen colombiano 500 g", categoria: "mercado", precio: 32900, icono: "bi-cup-straw", estrellas: 5, descripcion: "Café 100 % arábica del Huila, tostión media, en grano o molido.", dato: "Producido por pequeños caficultores" }
];

const ENVIO_GRATIS_DESDE = 150000;
const COSTO_ENVIO = 9900;
const CLAVE_CARRITO = "mg-carrito";
const CLAVE_FAVORITOS = "mg-favoritos";
const CUPONES = { BIENVENIDO10: 0.10 };

// ---------- Estado ----------
let categoriaActiva = "todas";
let carrito = leer(CLAVE_CARRITO);
let favoritos = leer(CLAVE_FAVORITOS);
let cuponAplicado = null;
let productoEnDetalle = null;
let cantidadDetalle = 1;

// ---------- Utilidades ----------
const $ = (sel) => document.querySelector(sel);
const pesos = (valor) => valor.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

// Quita tildes y pasa a minúsculas: "Café" y "cafe" se consideran iguales (incidencia BUG-01)
const normalizar = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const producto = (id) => PRODUCTOS.find(p => p.id === id);
const nombreCategoria = (id) => CATEGORIAS.find(c => c.id === id).nombre;

function leer(clave) {
  try { return JSON.parse(localStorage.getItem(clave)) || []; }
  catch { return []; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin almacenamiento */ }
}
function guardarCarrito() { guardar(CLAVE_CARRITO, carrito); }
function avisar(texto) {
  $("#toastTexto").textContent = texto;
  bootstrap.Toast.getOrCreateInstance($("#toast"), { delay: 2200 }).show();
}

// ---------- Categorías ----------
function pintarCategorias() {
  $("#listaCategorias").innerHTML = CATEGORIAS.map(c => `
    <div class="col-6 col-sm-4 col-lg">
      <button class="categoria ${c.id === categoriaActiva ? "activa" : ""}" data-categoria="${c.id}" aria-pressed="${c.id === categoriaActiva}">
        <i class="bi ${c.icono}"></i><span>${c.nombre}</span>
      </button>
    </div>`).join("");
}

$("#listaCategorias").addEventListener("click", (e) => {
  const boton = e.target.closest("[data-categoria]");
  if (!boton) return;
  categoriaActiva = boton.dataset.categoria;
  pintarCategorias();
  pintarProductos();
  document.getElementById("productos").scrollIntoView({ behavior: "smooth" });
});

// ---------- Productos ----------
function estrellas(n) {
  return Array.from({ length: 5 }, (_, i) => `<i class="bi ${i < n ? "bi-star-fill" : "bi-star"}"></i>`).join("");
}

function pintarProductos() {
  const texto = normalizar($("#buscador").value);
  const orden = $("#orden").value;

  let lista = PRODUCTOS.filter(p =>
    (categoriaActiva === "todas" || p.categoria === categoriaActiva) &&
    (normalizar(p.nombre).includes(texto) || normalizar(nombreCategoria(p.categoria)).includes(texto))
  );
  if (orden === "menor") lista.sort((a, b) => a.precio - b.precio);
  if (orden === "mayor") lista.sort((a, b) => b.precio - a.precio);

  const cat = CATEGORIAS.find(c => c.id === categoriaActiva);
  $("#textoFiltro").textContent = categoriaActiva === "todas"
    ? `Mostrando todas las categorías (${lista.length} productos)`
    : `Categoría: ${cat.nombre} (${lista.length} productos)`;

  $("#sinResultados").classList.toggle("d-none", lista.length > 0);
  $("#listaProductos").innerHTML = lista.map(p => `
    <div class="col-sm-6 col-lg-4 col-xl-3">
      <article class="card producto">
        <div class="imagen img-${p.categoria}">
          ${p.etiqueta ? `<span class="etiqueta">${p.etiqueta}</span>` : ""}
          <button class="btn-favorito ${favoritos.includes(p.id) ? "activo" : ""}" data-favorito="${p.id}"
                  aria-pressed="${favoritos.includes(p.id)}" aria-label="${favoritos.includes(p.id) ? "Quitar de" : "Agregar a"} favoritos: ${p.nombre}">
            <i class="bi ${favoritos.includes(p.id) ? "bi-heart-fill" : "bi-heart"}"></i>
          </button>
          <i class="bi ${p.icono}" aria-hidden="true"></i>
        </div>
        <div class="card-body d-flex flex-column">
          <small class="text-muted text-uppercase">${nombreCategoria(p.categoria)}</small>
          <h3 class="card-title mt-1"><button class="enlace-detalle" data-detalle="${p.id}">${p.nombre}</button></h3>
          <div class="estrellas mb-2" aria-label="${p.estrellas} de 5 estrellas">${estrellas(p.estrellas)}</div>
          <div class="mt-auto">
            ${p.antes ? `<div class="precio-antes">${pesos(p.antes)}</div>` : ""}
            <div class="precio mb-3">${pesos(p.precio)}</div>
            <button class="btn btn-mg w-100" data-agregar="${p.id}">
              <i class="bi bi-cart-plus"></i> Agregar al carrito
            </button>
          </div>
        </div>
      </article>
    </div>`).join("");
}

$("#buscador").addEventListener("input", pintarProductos);
$("#orden").addEventListener("change", pintarProductos);
$("#listaProductos").addEventListener("click", (e) => {
  const boton = e.target.closest("[data-agregar]");
  const fav = e.target.closest("[data-favorito]");
  const det = e.target.closest("[data-detalle]");
  if (boton) agregar(Number(boton.dataset.agregar));
  if (fav) alternarFavorito(Number(fav.dataset.favorito));
  if (det) abrirDetalle(Number(det.dataset.detalle));
});

// ---------- Detalle de producto (HU-01) ----------
function abrirDetalle(id) {
  const p = producto(id);
  productoEnDetalle = id; cantidadDetalle = 1;
  $("#detalleImagen").className = `detalle-imagen img-${p.categoria}`;
  $("#detalleImagen").innerHTML = `${p.etiqueta ? `<span class="etiqueta">${p.etiqueta}</span>` : ""}<i class="bi ${p.icono}" aria-hidden="true"></i>`;
  $("#detalleCategoria").textContent = nombreCategoria(p.categoria);
  $("#tituloDetalle").textContent = p.nombre;
  $("#detalleEstrellas").innerHTML = estrellas(p.estrellas);
  $("#detalleEstrellas").setAttribute("aria-label", `${p.estrellas} de 5 estrellas`);
  $("#detalleDescripcion").textContent = p.descripcion;
  $("#detalleDatos").innerHTML = `<li><i class="bi bi-check2-circle"></i> ${p.dato}</li>
    <li><i class="bi bi-truck"></i> ${p.precio >= ENVIO_GRATIS_DESDE ? "Envío gratis" : "Envío gratis en compras desde " + pesos(ENVIO_GRATIS_DESDE)}</li>
    <li><i class="bi bi-arrow-repeat"></i> 30 días para cambios</li>`;
  $("#detalleAntes").textContent = p.antes ? pesos(p.antes) : "";
  $("#detallePrecio").textContent = pesos(p.precio);
  pintarDetalleCantidad();
  pintarDetalleFavorito();
  bootstrap.Modal.getOrCreateInstance($("#modalDetalle")).show();
}
function pintarDetalleCantidad() { $("#detalleCantidad").textContent = cantidadDetalle; $("#detalleMenos").disabled = cantidadDetalle <= 1; }
function pintarDetalleFavorito() {
  const es = favoritos.includes(productoEnDetalle);
  $("#detalleFavorito").innerHTML = `<i class="bi ${es ? "bi-heart-fill" : "bi-heart"}"></i>`;
  $("#detalleFavorito").setAttribute("aria-label", es ? "Quitar de favoritos" : "Agregar a favoritos");
  $("#detalleFavorito").setAttribute("aria-pressed", es);
}
$("#detalleMenos").addEventListener("click", () => { if (cantidadDetalle > 1) cantidadDetalle--; pintarDetalleCantidad(); });
$("#detalleMas").addEventListener("click", () => { if (cantidadDetalle < 10) cantidadDetalle++; pintarDetalleCantidad(); });
$("#detalleFavorito").addEventListener("click", () => { alternarFavorito(productoEnDetalle); pintarDetalleFavorito(); });
$("#detalleAgregar").addEventListener("click", () => {
  agregar(productoEnDetalle, cantidadDetalle);
  bootstrap.Modal.getOrCreateInstance($("#modalDetalle")).hide();
});

// ---------- Favoritos (HU-02) ----------
function alternarFavorito(id) {
  const es = favoritos.includes(id);
  favoritos = es ? favoritos.filter(f => f !== id) : [...favoritos, id];
  guardar(CLAVE_FAVORITOS, favoritos);
  pintarFavoritos();
  pintarProductos();
  avisar(es ? "Se quitó de tus favoritos" : `${producto(id).nombre} se guardó en favoritos`);
}
function pintarFavoritos() {
  $("#contadorFavoritos").textContent = favoritos.length;
  $("#itemsFavoritos").innerHTML = favoritos.length === 0
    ? `<li class="list-group-item carrito-vacio border-0"><i class="bi bi-heart"></i>Aún no tienes favoritos.<br>Toca el corazón de un producto para guardarlo.</li>`
    : favoritos.map(id => {
        const p = producto(id);
        return `<li class="list-group-item item-carrito d-flex gap-3 align-items-center px-0">
          <div class="icono img-${p.categoria}"><i class="bi ${p.icono}"></i></div>
          <div class="flex-grow-1"><div class="small fw-semibold">${p.nombre}</div><div class="text-muted small">${pesos(p.precio)}</div></div>
          <button class="btn btn-sm btn-mg" data-fav-agregar="${p.id}" aria-label="Agregar al carrito: ${p.nombre}"><i class="bi bi-cart-plus"></i></button>
          <button class="btn btn-sm btn-outline-danger" data-fav-quitar="${p.id}" aria-label="Quitar de favoritos: ${p.nombre}"><i class="bi bi-trash"></i></button>
        </li>`;
      }).join("");
}
$("#itemsFavoritos").addEventListener("click", (e) => {
  const ag = e.target.closest("[data-fav-agregar]");
  const qu = e.target.closest("[data-fav-quitar]");
  if (ag) agregar(Number(ag.dataset.favAgregar));
  if (qu) alternarFavorito(Number(qu.dataset.favQuitar));
});

// ---------- Carrito ----------
function agregar(id, cantidad = 1) {
  const item = carrito.find(i => i.id === id);
  if (item) item.cantidad += cantidad;
  else carrito.push({ id, cantidad });
  guardarCarrito();
  pintarCarrito();
  avisar(`${producto(id).nombre} se agregó al carrito${cantidad > 1 ? ` (${cantidad} unidades)` : ""}`);
}

// Totales del pedido: subtotal, descuento por cupón (HU-04) y envío
function calcularTotales() {
  const subtotal = carrito.reduce((s, i) => s + producto(i.id).precio * i.cantidad, 0);
  const descuento = cuponAplicado ? Math.round(subtotal * CUPONES[cuponAplicado]) : 0;
  const base = subtotal - descuento;
  const envio = subtotal === 0 || base >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;
  return { subtotal, descuento, base, envio, total: base + envio };
}

function cambiarCantidad(id, delta) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) carrito = carrito.filter(i => i.id !== id);
  guardarCarrito();
  pintarCarrito();
}

function pintarCarrito() {
  const lista = $("#itemsCarrito");
  const unidades = carrito.reduce((s, i) => s + i.cantidad, 0);
  $("#contadorCarrito").textContent = unidades;

  if (carrito.length === 0) {
    lista.innerHTML = `<li class="list-group-item carrito-vacio border-0"><i class="bi bi-cart-x"></i>Tu carrito está vacío.<br>Explora el catálogo y agrega productos.</li>`;
  } else {
    lista.innerHTML = carrito.map(i => {
      const p = producto(i.id);
      return `
        <li class="list-group-item item-carrito d-flex gap-3 align-items-center px-0">
          <div class="icono img-${p.categoria}"><i class="bi ${p.icono}"></i></div>
          <div class="flex-grow-1">
            <div class="small fw-semibold">${p.nombre}</div>
            <div class="text-muted small">${pesos(p.precio)} c/u</div>
          </div>
          <div class="cantidad btn-group btn-group-sm" role="group" aria-label="Cantidad">
            <button class="btn btn-outline-secondary" data-menos="${p.id}" aria-label="Quitar uno">−</button>
            <span class="btn btn-light disabled">${i.cantidad}</span>
            <button class="btn btn-outline-secondary" data-mas="${p.id}" aria-label="Agregar uno">+</button>
          </div>
        </li>`;
    }).join("");
  }

  if (carrito.length === 0) cuponAplicado = null;
  const t = calcularTotales();
  $("#subtotal").textContent = pesos(t.subtotal);
  $("#filaDescuento").classList.toggle("d-none", t.descuento === 0);
  $("#descuento").textContent = "−" + pesos(t.descuento);
  $("#envio").textContent = t.subtotal > 0 && t.envio === 0 ? "Gratis" : pesos(t.envio);
  $("#total").textContent = pesos(t.total);

  // Barra de avance hacia el envío gratis (HU-05)
  const avance = Math.min(100, Math.round(t.base / ENVIO_GRATIS_DESDE * 100));
  $("#barraEnvio").style.width = avance + "%";
  $("#barraEnvio").classList.toggle("completa", avance >= 100);
  $("#metaEnvio .progress").setAttribute("aria-valuenow", avance);
  $("#textoMetaEnvio").innerHTML = t.subtotal === 0
    ? "Agrega productos para ver tu envío."
    : avance >= 100
      ? `<i class="bi bi-truck"></i> <strong>¡Tu envío es gratis!</strong>`
      : `Te faltan <strong>${pesos(ENVIO_GRATIS_DESDE - t.base)}</strong> para el envío gratis.`;
  if (!cuponAplicado) $("#mensajeCupon").textContent = "";
  $("#btnPagar").disabled = carrito.length === 0;
  $("#btnVaciar").disabled = carrito.length === 0;
}

$("#itemsCarrito").addEventListener("click", (e) => {
  const mas = e.target.closest("[data-mas]");
  const menos = e.target.closest("[data-menos]");
  if (mas) cambiarCantidad(Number(mas.dataset.mas), 1);
  if (menos) cambiarCantidad(Number(menos.dataset.menos), -1);
});
$("#btnVaciar").addEventListener("click", () => { carrito = []; guardarCarrito(); pintarCarrito(); avisar("Carrito vacío"); });

// ---------- Cupón de descuento (HU-04) ----------
$("#formCupon").addEventListener("submit", (e) => {
  e.preventDefault();
  const codigo = $("#cupon").value.trim().toUpperCase();
  const msj = $("#mensajeCupon");
  if (carrito.length === 0) { msj.className = "small mb-3 text-danger"; msj.textContent = "Agrega productos antes de usar un cupón."; return; }
  if (CUPONES[codigo]) {
    cuponAplicado = codigo;
    pintarCarrito();
    msj.className = "small mb-3 text-success";
    msj.innerHTML = `<i class="bi bi-check-circle"></i> Cupón ${codigo} aplicado: 10 % de descuento.`;
  } else {
    msj.className = "small mb-3 text-danger";
    msj.textContent = `El cupón «${codigo}» no es válido.`;
  }
});

// ---------- Proceso de pago (HU-03) ----------
function pintarResumenPago() {
  const t = calcularTotales();
  const unidades = carrito.reduce((s, i) => s + i.cantidad, 0);
  $("#resumenPago").innerHTML = `
    <h3 class="h6 mb-2">Resumen del pedido (${unidades} ${unidades === 1 ? "producto" : "productos"})</h3>
    ${carrito.map(i => `<div class="d-flex justify-content-between small gap-2"><span>${i.cantidad} × ${producto(i.id).nombre}</span><span class="text-nowrap">${pesos(producto(i.id).precio * i.cantidad)}</span></div>`).join("")}
    <hr class="my-2">
    ${t.descuento ? `<div class="d-flex justify-content-between small text-success"><span>Descuento ${cuponAplicado}</span><span>−${pesos(t.descuento)}</span></div>` : ""}
    <div class="d-flex justify-content-between small"><span>Envío</span><span>${t.envio === 0 ? "Gratis" : pesos(t.envio)}</span></div>
    <div class="d-flex justify-content-between fw-bold fs-5"><span>Total a pagar</span><span>${pesos(t.total)}</span></div>`;
}
$("#btnPagar").addEventListener("click", () => {
  if (carrito.length === 0) return;
  $("#pasoDatos").classList.remove("d-none");
  $("#pasoConfirmacion").classList.add("d-none");
  $("#formPago").classList.remove("was-validated");
  $("#errorMetodo").classList.add("d-none");
  pintarResumenPago();
  bootstrap.Offcanvas.getOrCreateInstance($("#carrito")).hide();
  bootstrap.Modal.getOrCreateInstance($("#modalPago")).show();
});
$("#metodosPago").addEventListener("change", () => $("#errorMetodo").classList.add("d-none"));
$("#formPago").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const metodo = form.querySelector("input[name=metodo]:checked");
  $("#errorMetodo").classList.toggle("d-none", !!metodo);
  if (!form.checkValidity() || !metodo) { form.classList.add("was-validated"); return; }
  const t = calcularTotales();
  const pedido = "MG-" + Date.now().toString().slice(-6);
  const nombre = $("#pagoNombre").value.trim().split(" ")[0];
  const conf = $("#textoConfirmacion");
  conf.textContent = `Gracias, ${nombre}. Tu pedido ${pedido} por ${pesos(t.total)} (pago: ${metodo.value}) llegará a ${$("#pagoCiudad").value} en 24 a 72 horas.`;
  $("#pasoDatos").classList.add("d-none");
  $("#pasoConfirmacion").classList.remove("d-none");
  $("#btnSeguir").focus(); // el foco pasa al mensaje de confirmación (teclado y lectores de pantalla)
  carrito = []; cuponAplicado = null; $("#cupon").value = "";
  guardarCarrito(); pintarCarrito();
  form.reset(); form.classList.remove("was-validated");
});

// ---------- Formulario de contacto ----------
$("#formContacto").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
  const nombre = $("#nombre").value.trim().split(" ")[0];
  const alerta = $("#alertaForm");
  alerta.textContent = `Gracias, ${nombre}. Recibimos tu mensaje y te responderemos en menos de 24 horas.`;
  alerta.classList.remove("d-none");
  form.reset();
  form.classList.remove("was-validated");
});

// ---------- Sección "El proyecto" ----------
function pintarVideo() {
  const contenedor = $("#contenedorVideo");
  const id = contenedor.dataset.videoId.trim();
  contenedor.innerHTML = id
    ? `<iframe src="https://www.youtube.com/embed/${id}" title="Video de demostración del proyecto MercadoGlobal" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
    : `<div class="video-pendiente"><i class="bi bi-camera-video"></i><strong>Video de demostración</strong><span class="small">Aquí se mostrará el video explicativo del desarrollo del sitio.</span></div>`;
}

function sumarHoras() {
  const total = [...document.querySelectorAll("#tablaTiempo .horas")]
    .reduce((s, celda) => s + Number(celda.textContent.replace(",", ".")), 0);
  $("#totalHoras").textContent = `${total} h`;
}

// ---------- Tablero Kanban de la versión 2.0 ----------
const COLUMNAS = [
  { id: "backlog",  nombre: "Backlog" },
  { id: "porhacer", nombre: "Por hacer" },
  { id: "progreso", nombre: "En progreso", wip: 2 },
  { id: "pruebas",  nombre: "En pruebas", wip: 2 },
  { id: "hecho",    nombre: "Hecho" }
];
const TARJETAS = {
  "HU-01": { titulo: "Ver el detalle de un producto", tipo: "historia", puntos: 3 },
  "HU-02": { titulo: "Guardar productos en favoritos", tipo: "historia", puntos: 3 },
  "HU-03": { titulo: "Pagar con datos de envío y método de pago", tipo: "historia", puntos: 5 },
  "HU-04": { titulo: "Aplicar un cupón de descuento", tipo: "historia", puntos: 2 },
  "HU-05": { titulo: "Ver cuánto falta para el envío gratis", tipo: "historia", puntos: 1 },
  "HU-06": { titulo: "Buscar sin importar tildes, también por categoría", tipo: "historia", puntos: 2 },
  "HU-07": { titulo: "Conocer cómo se desarrolló el sitio", tipo: "historia", puntos: 2 },
  "HU-08": { titulo: "Calificar y comentar un producto", tipo: "historia", puntos: 5 },
  "HU-09": { titulo: "Crear una cuenta e iniciar sesión", tipo: "historia", puntos: 8 },
  "BUG-01": { titulo: "La búsqueda «cafe» no encuentra «Café»", tipo: "error" },
  "BUG-02": { titulo: "Finalizar compra vaciaba el carrito sin pedir datos", tipo: "error" },
  "BUG-03": { titulo: "Iconos de redes sin enlace ni etiqueta", tipo: "error" },
  "BUG-04": { titulo: "La página mencionaba Atom, que ya no se usa", tipo: "error" },
  "BUG-05": { titulo: "Desplazamiento horizontal en celular (Contacto)", tipo: "error" }
};
// Estado del tablero en cada momento de la iteración (revisado en las reuniones diarias)
const MOMENTOS = [
  { id: "d1", nombre: "Día 1", estado: {
      backlog: ["HU-08", "HU-09"], porhacer: ["BUG-01", "BUG-02", "HU-03", "HU-01", "HU-02", "HU-06", "HU-04", "HU-05", "BUG-03", "BUG-04", "HU-07"],
      progreso: [], pruebas: [], hecho: [] } },
  { id: "d2", nombre: "Día 2", estado: {
      backlog: ["HU-08", "HU-09"], porhacer: ["HU-02", "HU-06", "HU-04", "HU-05", "BUG-03", "BUG-04", "HU-07"],
      progreso: ["HU-03", "HU-01"], pruebas: ["BUG-01", "BUG-02"], hecho: [] } },
  { id: "d4", nombre: "Día 4", estado: {
      backlog: ["HU-08", "HU-09"], porhacer: ["BUG-05", "BUG-04", "HU-07"],
      progreso: ["HU-04", "HU-05"], pruebas: ["HU-02", "HU-06"], hecho: ["BUG-01", "BUG-02", "HU-01", "HU-03", "BUG-03"] } },
  { id: "fin", nombre: "Cierre", estado: {
      backlog: ["HU-09"], porhacer: ["HU-08"], progreso: [], pruebas: [],
      hecho: ["BUG-01", "BUG-02", "HU-01", "HU-03", "BUG-03", "HU-02", "HU-06", "HU-04", "HU-05", "BUG-05", "BUG-04", "HU-07"] } }
];
let momentoActivo = "fin";

function pintarKanban() {
  $("#selectorTablero").innerHTML = `<span class="small fw-semibold me-1">Ver tablero en:</span>` + MOMENTOS.map(m =>
    `<button class="btn btn-sm ${m.id === momentoActivo ? "btn-mg" : "btn-outline-secondary"}" data-momento="${m.id}" aria-pressed="${m.id === momentoActivo}">${m.nombre}</button>`).join("");
  const estado = MOMENTOS.find(m => m.id === momentoActivo).estado;
  $("#tableroKanban").innerHTML = COLUMNAS.map(col => {
    const ids = estado[col.id];
    const excedida = col.wip && ids.length > col.wip;
    return `<div class="kanban-col ${excedida ? "excedida" : ""}">
      <div class="kanban-cab"><span>${col.nombre}</span><span class="badge ${col.wip ? "bg-accent text-dark" : "bg-secondary"}">${ids.length}${col.wip ? " / " + col.wip : ""}</span></div>
      ${ids.map(id => { const t = TARJETAS[id]; return `
        <div class="kanban-tarjeta ${t.tipo}">
          <div class="d-flex justify-content-between"><strong>${id}</strong>${t.puntos ? `<span class="small text-muted">${t.puntos} pts</span>` : `<i class="bi bi-bug text-danger" aria-label="Error"></i>`}</div>
          <div class="small">${t.titulo}</div>
        </div>`; }).join("") || `<div class="small text-muted text-center py-2">Sin tarjetas</div>`}
    </div>`;
  }).join("");
}
$("#selectorTablero").addEventListener("click", (e) => {
  const b = e.target.closest("[data-momento]");
  if (b) { momentoActivo = b.dataset.momento; pintarKanban(); }
});

// ---------- Registro de incidencias ----------
const INCIDENCIAS = [
  ["BUG-01", "La búsqueda no reconocía palabras sin tilde («cafe» no encontraba «Café»).", "Alta", "Cerrada"],
  ["BUG-02", "«Finalizar compra» vaciaba el carrito sin pedir datos de envío ni confirmar.", "Alta", "Cerrada"],
  ["BUG-03", "Iconos de redes sociales sin enlace ni texto para lectores de pantalla.", "Media", "Cerrada"],
  ["BUG-04", "La sección El proyecto mencionaba Atom, retirado en 2022.", "Baja", "Cerrada"],
  ["BUG-05", "En celulares (390 px) la sección Contacto generaba desplazamiento horizontal.", "Media", "Cerrada"],
  ["MEJ-06", "El carrito no indicaba cuánto faltaba para obtener el envío gratis.", "Media", "Cerrada"]
];
function pintarIncidencias() {
  $("#tablaIncidencias").innerHTML = INCIDENCIAS.map(([id, d, p, e]) =>
    `<tr><td class="fw-semibold">${id}</td><td class="small">${d}</td><td><span class="badge prioridad-${p.toLowerCase()}">${p}</span></td><td><span class="badge bg-success">${e}</span></td></tr>`).join("");
}

// ---------- Menú activo al hacer scroll ----------
function marcarMenu() {
  const enlaces = document.querySelectorAll(".navbar .nav-link");
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(en => {
      if (en.isIntersecting) {
        enlaces.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("header[id], section[id]").forEach(s => observador.observe(s));

  // En móvil, cerrar el menú al elegir una opción
  enlaces.forEach(a => a.addEventListener("click", () => {
    const menu = document.getElementById("menu");
    if (menu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));
}

// ---------- Inicio ----------
$("#anio").textContent = new Date().getFullYear();
pintarCategorias();
pintarProductos();
pintarCarrito();
pintarFavoritos();
pintarKanban();
pintarIncidencias();
pintarVideo();
sumarHoras();
marcarMenu();
