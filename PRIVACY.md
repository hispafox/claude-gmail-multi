# Política de privacidad — gmail-mcp

gmail-mcp es un servidor MCP de uso personal. Lo ejecuta su dueño en su propio equipo para que
Claude pueda leer, buscar, etiquetar y redactar correo en sus cuentas de Gmail. No es un servicio
para terceros.

## Qué datos toca

- **El correo de las cuentas que autoriza su dueño**, a través de la API de Gmail con el permiso
  `gmail.modify`. Ese permiso no deja borrar correo de forma permanente ni cambiar los ajustes de
  la cuenta.
- **Un token de acceso por cuenta**, guardado en el equipo del usuario, en
  `~/.gmail-mcp/tokens/<alias>.json`.

## A dónde van

A ningún sitio. El servidor solo se conecta a `googleapis.com`. No hay servidores intermedios, no
se recogen estadísticas y no se comparte nada con nadie. El correo que se lee lo procesa el cliente
MCP que el usuario tenga configurado en su equipo.

## Cómo se revoca

Desde la cuenta de Google, en [myaccount.google.com/permissions](https://myaccount.google.com/permissions),
o borrando el fichero del token en `~/.gmail-mcp/tokens/`.

## Contacto

A través de GitHub: [github.com/hispafox](https://github.com/hispafox).
