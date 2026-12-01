# Seguridad de producción

La API falla al iniciar si `APP_ENV=production` conserva una configuración
insegura. Antes de desplegar se deben definir, como mínimo:

```dotenv
APP_ENV=production
DEBUG=false
SESSION_COOKIE_SECURE=true
CORS_ORIGINS=https://www.tophouse.com
ALLOWED_HOSTS=api.tophouse.com
```

`CORS_ORIGINS` acepta una lista separada por comas y en producción solo admite
orígenes HTTPS. `ALLOWED_HOSTS` contiene nombres de host sin esquema ni ruta y
no admite el comodín `*` en producción.

## Controles de la aplicación

- Cookies de sesión `Secure`, `HttpOnly`, `SameSite=Lax` y protección CSRF.
- Validación del encabezado `Host` para reducir ataques de host-header.
- Métodos y encabezados CORS limitados a los usados por la aplicación.
- Swagger, ReDoc y el esquema OpenAPI deshabilitados en producción.
- HSTS, CSP, anti-framing, `nosniff`, política de referente y permisos mínimos.

## Responsabilidad del proxy

El balanceador o reverse proxy debe terminar HTTPS, redirigir HTTP a HTTPS,
preservar el host original y limitar el tamaño máximo de requests. HSTS solo se
emite en producción; no debe habilitarse antes de comprobar HTTPS en todos los
subdominios incluidos.
# Contacto por WhatsApp y límites de tráfico

El contacto flotante abre directamente WhatsApp al número configurado en
`VITE_WHATSAPP_NUMBER` (por defecto, el teléfono comercial 5492664320295).
No crea un endpoint de envío ni envía mensajes automáticamente.
El intervalo de 30 segundos se conserva en localStorage entre recargas y
pestañas del mismo navegador. Es una medida de interfaz; un bot puede omitirla.

La plantilla Nginx del contenedor limita por IP las solicitudes a `/api/`
a 10 por segundo con ráfagas de 20, y las páginas a 15 por segundo con
ráfagas de 30. El exceso devuelve HTTP 429. Estos límites no se ejecutan en
el servidor Vite de desarrollo. Los assets, media y healthchecks conservan
su comportamiento existente.

Antes de producción, activar protección DDoS/WAF en el proveedor de hosting
o CDN y restringir el acceso directo al origen. Nginx no impide por sí solo
ataques distribuidos que saturen la conexión. Si se utiliza un proxy/CDN,
configurar la IP real exclusivamente desde sus rangos de confianza antes
de habilitar estos límites; de otro modo los visitantes compartirán la IP
del proxy. No confiar globalmente en X-Forwarded-For.
