# Código Naranja

Sitio estático. Para verlo en local, ejecutá `python3 -m http.server 8000 --bind 127.0.0.1` desde la raíz y abrí [localhost:8000](http://localhost:8000). La carga de módulos y del archivo de proyectos requiere HTTP. No hay que instalar dependencias ni compilar.

## Agregar una colaboración

Editá únicamente [proyectos.json](proyectos.json). Agregá un objeto dentro de la lista, separado del anterior por una coma. El orden de la lista determina el del archivo. Este es un ejemplo mínimo.

```json
{
  "name": "Nombre del proyecto",
  "type": "Aplicación móvil",
  "url": "https://example.com/",
  "desc": "Qué problema resolvimos y para quién."
}
```

Podés agregar estos campos opcionales en el mismo objeto.

- `image` admite la URL HTTPS directa de una imagen o la ruta de un archivo existente. Si falta o falla, el sitio muestra una portada gráfica.
- `lines` permite dividir el título en dos renglones, por ejemplo `["Nombre", "del proyecto"]`.
- `title` es el titular del detalle. Por defecto se usa `name`.
- `scope` agrega la sección «Qué hicimos» en el detalle.

Verificá la sintaxis con `python3 -m json.tool proyectos.json` y recargá la página. Una entrada incompleta se omite. Si el archivo entero tiene un error de sintaxis, el sitio muestra un aviso en el archivo de colaboraciones.
