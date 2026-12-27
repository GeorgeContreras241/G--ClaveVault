# ClaveVault - Gestor de Contraseñas Seguro

Gestor de contraseñas con cifrado local y autenticación WebAuthn. Construido con Next.js 16 y enfocado en privacidad zero-knowledge.

## Características

### Fase 1 - Actual
- **Encriptación Local**: Contraseñas encriptadas con Web Crypto API (AES-GCM + PBKDF2)
- **Multi-bóveda**: Varias bóvedas por usuario, cada una con su propio nombre, salt y master key independiente
- **Vault Seguro**: Sistema de bóveda con salt, IV y derived key por bóveda
- **Gestión de Credenciales**: CRUD completo con búsqueda, filtros y favoritos
- **Generador de Contraseñas**: Opciones configurables (longitud, mayúsculas, números, símbolos)
- **Importación/Exportación**: Archivos `.enc` encriptados
- **Interfaz Vault**: Diseño moderno con tema personalizado
- **WebAuthn**: Autenticación biométrica y hardware (Face ID, huella, YubiKey) con sesiones en Redis
- **Seguridad de servidor**: Validaciones centralizadas, CSRF (origen + doble cookie), rate limiting y cabeceras HTTP seguras

### Fase 2 - Próximamente
- **Multi-dispositivo**: Sincronización segura entre dispositivos
- **Extensiones**: Browser extensions para autocompletado

## Tecnología

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS v4, shadcn/ui |
| Estado | Zustand |
| Base de datos | Prisma + PostgreSQL |
| Sesiones y retos | Upstash Redis (almacén en memoria en local) |
| Auth | WebAuthn + cookies `httpOnly` |
| Criptografía | Web Crypto API (PBKDF2, AES-GCM) |
| Notificaciones | Sileo |

## Estructura

```
ClaveVault/
├── app/                         # Next.js App Router: páginas, layouts y API
│   ├── (auth)/online/           # Página /online
│   ├── api/                     # Handlers para autenticación y bóvedas
│   ├── icon.svg                 # Icono del sitio (favicon)
│   ├── offline/                 # Página /offline
│   └── passwords/               # Página /passwords
├── features/                    # Funcionalidades de la interfaz
│   ├── auth/                    # Pantallas de autenticación
│   ├── offline/                 # Acceso y desbloqueo local
│   ├── online/                  # Flujos de bóvedas online
│   └── vault-management/        # Gestión de contraseñas y bóvedas
├── commons/                     # Código compartido entre funcionalidades
│   ├── components/              # UI compartida, layout, providers y SEO
│   ├── constants/               # Constantes de la aplicación
│   ├── lib/                     # Helpers de API, cifrado, validación y bóvedas
│   │   ├── http/                # Cliente fetch del navegador
│   │   ├── notifications/       # Fachada de notificaciones
│   │   └── ui/                  # Utilidades para clases CSS
│   └── storage/                 # Store Zustand para el estado de las bóvedas
├── server/                      # Lógica y servicios de backend
│   ├── db/                      # Cliente Prisma y cliente generado
│   ├── features/                # Auth, cache, challenge, CSRF, rate-limit, session y vault
│   ├── validation/              # Validación de solicitudes de servidor
│   ├── shared/                  # Cookies, criptografía e IP
│   ├── http/                    # Respuestas y manejo de errores HTTP
│   ├── redis/                   # Cliente Redis
│   └── config/                  # Configuración de servicios
├── prisma/                      # Esquema y migraciones de base de datos
├── public/                      # Recursos estáticos (por ejemplo, video/)
├── types/                       # Tipos compartidos
├── docs/                        # Documentación técnica
└── proxy.ts                     # Protección de origen, sesión y CSRF
```

Las páginas de `app/` conectan las rutas con las funcionalidades de `features/`.
Los handlers de `app/api/` delegan la lógica en `server/`. `commons/` agrupa
componentes y utilidades reutilizadas por varias funcionalidades. El esquema y
las migraciones de Prisma están en `prisma/`; el cliente de base de datos vive
en `server/db/`.

## Instalación

### Prerrequisitos
- Node.js 20+
- PostgreSQL
- npm

### Setup

```bash
# Clonar
git clone <repository-url>
cd ClaveVault

# Instalar dependencias
npm install

# Configurar base de datos y Redis
cp .env.example .env
# Editar DATABASE_URL, RP_ID, ORIGIN y las claves de Upstash Redis en .env

# Ejecutar migraciones y generar el cliente de Prisma
npx prisma migrate dev
npx prisma generate

# Iniciar desarrollo
npm run dev
```

> **Redis:** en producción son obligatorias `UPSTASH_REDIS_REST_URL` y
> `UPSTASH_REDIS_REST_TOKEN` (gratuitas en [Upstash](https://upstash.com/)).
> Si no están definidas, `npm run dev` usa un almacén en memoria que se
> vacía al reiniciar.

Abrir [http://localhost:3000](http://localhost:3000)

## Variables de Entorno

```env
# Base de datos PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/clavevault"

# WebAuthn (Relying Party)
RP_ID="localhost"
ORIGIN="http://localhost:3000"

# Redis (Upstash) — obligatorio en producción
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# URL pública del sitio (SEO, sitemap, canonical)
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

## Scripts

```bash
npm run dev            # Desarrollo
npm run build          # Build producción
npm run start          # Servidor producción
npm run lint           # ESLint
npm run lint:fix       # ESLint con auto-corrección
npm run format         # Formatear con Prettier
npm run format:check   # Verificar formato
```

## Seguridad

**Del lado del cliente (zero-knowledge)**
- **Zero Knowledge**: El servidor nunca ve tus contraseñas en texto plano
- **Encriptación Local**: Todo se cifra antes de salir del navegador
- **Derived Key**: PBKDF2 con salt único por usuario
- **AES-GCM**: Encriptación autenticada con IV aleatorio de 12 bytes

**Del lado del servidor**
- **Validaciones centralizadas**: toda la entrada pasa por `ValidationService` (Content-Type, tamaño por streaming, formato WebAuthn, `iv` de 12 bytes)
- **CSRF en dos capas**: validación de `Origin`/`Referer` en `proxy.ts` para todo POST + token de doble cookie (`X-CSRF-Token`, comparado en tiempo constante)
- **WebAuthn**: retos con TTL de 5 min, uso único atómico e índice aleatorio de 128 bits; la credencial se busca por `userId` y el email sale del reto, no del cliente
- **Sesiones en Redis**: token de 256 bits del que solo se persiste `sha256`, cookie `httpOnly` + `SameSite=Lax` + `Secure`, expiración deslizante de 30 min
- **Rate limiting**: 20 intentos / 15 min por IP en autenticación; 240 lecturas / min, 120 escrituras / min y 20 altas o bajas / hora por usuario en las bóvedas (`429` con `Retry-After`)
- **Cabeceras HTTP**: CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y HSTS en producción
- **Sin caché en la API**: todas las respuestas de `/api/*` llevan `Cache-Control: no-store`

## Roadmap

- [x] Sistema de vault con encriptación
- [x] CRUD de contraseñas
- [x] Generador de contraseñas
- [x] Importación/Exportación
- [x] WebAuthn integration
- [x] Validaciones de servidor como servicio
- [x] Protección CSRF
- [x] Sesiones y retos en Redis
- [ ] Sincronización multi-dispositivo
- [ ] Browser extensions

---

**ClaveVault** es un proyecto educativo. Para uso crítico, considera soluciones auditadas profesionalmente (Bitwarden, 1Password, etc.).
