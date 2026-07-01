# Documentacion de despliegue del aplicativo

## Introduccion

- El aplicativo Sweet Medical se encuentra dividido en backend y frontend. 
- Ambos componentes se despliegan de forma independiente.

El backend se publica en Render utilizando Docker. 
El frontend se publica en Railway utilizando Docker y Nginx. 
La base de datos utilizada en produccion es MongoDB Atlas.

## Tecnologias utilizadas

- Backend: Node.js, Express, MongoDB, Docker y Render.
- Frontend: React, Docker, Nginx y Railway.
- Base de datos: MongoDB Atlas.
- Control de versiones: GitHub.

## Variables de entorno

Cada plataforma tiene configuradas sus propias variables desde el panel correspondiente.

### Backend en Render

Variables utilizadas por el backend:

```env
API_URL=https://sweet-medical.onrender.com
FRONT_URL=https://url-del-frontend-en-railway
JWT_SECRET=clave_secreta
MONGO_URI=mongodb+srv://usuario:password@cluster.mongodb.net/sweet_medical
NODE_ENV=production
```

### Frontend en Railway

Variables utilizadas por el frontend:

```env
REACT_APP_API_URL=https://sweet-medical.onrender.com
PORT=80
```

En el frontend, `REACT_APP_API_URL` se aplica durante el proceso de build. Por ese motivo, si se modifica esta variable en Railway, es necesario redeployar el servicio.

## Despliegue inicial del backend

1. Crear un cluster en MongoDB Atlas.
2. Crear un usuario de base de datos.
3. Habilitar el acceso de red correspondiente. Para una configuracion rapida se puede permitir el acceso desde cualquier IP con `0.0.0.0/0`.
4. Obtener la connection string de MongoDB Atlas.
5. En Render, crear un nuevo Web Service conectado al repositorio del backend.
6. Seleccionar despliegue mediante Docker.
7. Cargar las variables de entorno necesarias en Render.
8. Ejecutar el primer deploy.
9. Verificar que el servicio responda correctamente desde la URL generada por Render.


## Despliegue inicial del frontend

1. En Railway, crear un nuevo proyecto.
2. Conectar el repositorio del frontend desde GitHub.
3. Railway detecta el `Dockerfile` y construye la imagen del frontend.
4. Configurar las variables de entorno:

```env
REACT_APP_API_URL=https://sweet-medical.onrender.com
PORT=80
```

5. En la seccion de networking, exponer el servicio publicamente.
6. Como el frontend corre con Nginx dentro del contenedor, el puerto objetivo debe ser `80`.
7. Generar el dominio publico provisto por Railway.
8. Acceder a la URL generada para verificar que la aplicacion cargue correctamente.

## Ejecucion local con Docker

Para levantar el backend localmente con MongoDB usando Docker Compose, se utiliza un archivo `.env` local con la URI apuntando al servicio de Mongo dentro de Docker:

```env
API_URL=http://localhost:8080
FRONT_URL=http://localhost:5173
JWT_SECRET=tu_clave_secreta
MONGO_URI=mongodb://mongo:27017/sweet_medical
NODE_ENV=development
PORT=8080
```

```powershell
docker compose up --build
```

## Proceso para subir una nueva release a produccion

1. Realizar los cambios en el codigo.
2. Probar localmente el backend y el frontend.
3. Verificar que las variables de entorno necesarias esten cargadas en Render y Railway.
4. Subir los cambios a la branch configurada para produccion.
5. Render detecta los cambios del backend y ejecuta un nuevo deploy automaticamente.
6. Railway detecta los cambios del frontend y ejecuta un nuevo deploy automaticamente.
7. Verificar los logs de ambas plataformas.
8. Probar el flujo principal de la aplicacion desde la URL publica del frontend.
9. Confirmar que el frontend este consumiendo correctamente la API del backend desplegado.

## Consideraciones importantes

- El archivo `.env` no debe subirse al repositorio.
- Se recomienda mantener un archivo `.env.example` con los nombres de las variables requeridas.
- Para produccion, el backend debe usar la URI de MongoDB Atlas.
- Para desarrollo local con Docker, el backend debe usar:

```env
MONGO_URI=mongodb://mongo:27017/sweet_medical
```

- En Railway, el frontend debe exponer el puerto `80`, ya que Nginx escucha en ese puerto dentro del contenedor.
- Si se modifica `REACT_APP_API_URL`, es necesario reconstruir y redeployar el frontend.
- En Render, si se utiliza un plan gratuito, el backend puede entrar en reposo tras un periodo de inactividad, por lo que la primera request puede demorar algunos segundos.
