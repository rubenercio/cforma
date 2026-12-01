Práctica Aplicaciones Web 2026 - Centro de Formación
Instrucciones de instalación y ejecución

1. Requisitos

- Node.js 22 LTS o posterior y npm.
- MariaDB. Puedes usar la instalación incluida en XAMPP.
- El archivo aw_practica.sql oficial, disponible en el Campus Virtual.

2. Preparar la base de datos

Inicia MariaDB. Si utilizas XAMPP, inicia el servicio MySQL desde
su panel de control. Si vas a usar phpMyAdmin, inicia también Apache.

Importa el archivo aw_practica.sql oficial. Si el script no crea la
base de datos, crea una con el nombre aw_practica, selecciónala e
importa el script dentro de ella.

Haz el mismo proceso para ecargar los datos iniciales con aw_datos.sql. Las contraseñas de los usuarios 
están en texto plano. La aplicación verifica las contraseñas con bcrypt, por lo que primero 
debes convertirlas a hashes. Para ello ejecuta el siguiente comando en la terminal:

    node encriptar-pwds.js

3. Configurar la conexión

En la carpeta raíz del proyecto, crea un archivo llamado .env y rellénalo
para cada variable process.env.* de config/db.js

Ejemplo para una instalación local de XAMPP con el usuario root
y contraseña vacía:
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=
    DB_NAME=aw_practica

Ajusta los valores según tu instalación. En Windows, comprueba que
el archivo se llame .env y no .env.txt. El archivo .env
es local, está en .gitignore y debe quedar fuera del ZIP de entrega.

4. Instalar y arrancar la aplicación

Abre una terminal en la raíz del proyecto, donde está package.json,
y ejecuta:

    npm ci
    npm run dev

El script npm run dev arranca la aplicación con Nodemon y carga
la configuración del .env. También puedes iniciar la aplicación
directamente con:

    node --env-file=.env app.js

Abre http://localhost:3000 en el navegador.
Para detener el servidor, pulsa Ctrl+C en la terminal.

5. Si la aplicación no arranca

- Comprueba que MariaDB esté en ejecución.
- Revisa que el archivo .env esté en la raíz del proyecto.
- Verifica que DB_NAME coincida con la base de datos importada
y que el usuario configurado tenga acceso a ella.
- Si el puerto 3000 está ocupado, detén el proceso que lo utiliza
y vuelve a iniciar la aplicación.
- Si XAMPP no puede iniciar MariaDB porque el puerto 3306 está
ocupado, comprueba si ya hay un servidor MySQL o MariaDB en ese
puerto. Si puedes usarlo, importa allí la base de datos. Si
configuras MariaDB en otro puerto, indica ese puerto en
config/db.js