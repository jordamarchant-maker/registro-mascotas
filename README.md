# Registro Civil de Mascotas

Evaluación final Módulo 6 — Desarrollo de Aplicaciones Full Stack JavaScript Trainee V2.0

## Objetivo de la aplicación

Implementar un sistema de registro de mascotas para el (ficticio) Ministerio de las
Mascotas del gobierno de Chile. El sistema permite almacenar el nombre de cada
mascota junto con el RUT de su dueño/a, persistiendo la información en un archivo
JSON en el servidor.

El proyecto está compuesto por:

- **Backend (Node.js + Express):** expone un servicio web que administra el registro
  de mascotas mediante los siguientes métodos HTTP:
  - `GET /api/mascotas` → retorna todas las mascotas registradas.
  - `GET /api/mascotas?nombre=X` → retorna la mascota con ese nombre y el RUT de su dueño.
  - `GET /api/mascotas?rut=Y` → retorna todas las mascotas asociadas a ese RUT.
  - `POST /api/mascotas` → inserta una nueva mascota (body JSON: `{ "nombre": "...", "rut": "..." }`).
  - `DELETE /api/mascotas?nombre=X` → elimina la mascota con ese nombre, si existe.
  - `DELETE /api/mascotas?rut=Y` → elimina todas las mascotas asociadas a ese RUT.

- **Frontend (HTML + CSS + JavaScript + Axios):** permite registrar, listar, buscar
  y eliminar mascotas consumiendo el servicio web anterior mediante Axios, con
  captura y manejo de errores (errores de validación del servidor, errores de red
  y errores inesperados).

## Estructura del proyecto

```
registro-mascotas/
├── server.js              # Backend Express
├── package.json
├── data/
│   └── mascotas.json      # Almacenamiento persistente de las mascotas
└── public/
    ├── index.html          # Menú principal
    ├── registrar.html      # Registro de una nueva mascota
    ├── listado.html        # Listado completo de mascotas
    ├── buscar.html         # Búsqueda por nombre o RUT
    ├── eliminar.html       # Eliminación por nombre o RUT
    └── style.css
```

## Cómo ejecutar el proyecto

```bash
npm install
node server.js
```

Luego abrir en el navegador: `http://localhost:3000/index.html`

## Manejo de errores

El backend valida:
- Campos obligatorios faltantes (nombre, RUT).
- Formato de RUT inválido.
- Mascotas duplicadas por nombre (409).
- Búsquedas o eliminaciones sin resultados (404).
- Errores internos de lectura/escritura del archivo JSON (500).

El frontend captura estos errores mediante Axios (`error.response`, `error.request`
y errores inesperados) y los muestra de forma clara al usuario.

## Autor/a

Jordi

## URL del repositorio

https://github.com/jordamarchant-maker/registro-mascotas
