# Plataforma Aliá - Despliegue en Plesk

Guía completa para desplegar la Plataforma Aliá en Plesk con Node.js y MariaDB.

## 📋 Requisitos Previos

- Plesk con soporte para Node.js 18+
- MariaDB 10.9+
- Dominio configurado
- Acceso FTP/SSH al servidor

## 🚀 Pasos de Instalación

### 1. Preparar la Base de Datos

1. **Crear base de datos en Plesk:**
   - Ve a "Bases de Datos" en tu panel de Plesk
   - Crea una nueva base de datos: `plataforma_alia`
   - Anota el usuario, contraseña y host

2. **Configurar charset UTF8MB4:**
   ```sql
   ALTER DATABASE plataforma_alia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

### 2. Subir Archivos

1. **Via FTP/File Manager:**
   - Sube todos los archivos del proyecto al directorio `httpdocs`
   - Asegúrate de incluir el archivo `.env.example`

2. **Via Git (recomendado):**
   ```bash
   cd httpdocs
   git clone https://github.com/tu-usuario/plataforma-alia.git .
   ```

### 3. Configurar Variables de Entorno

1. **Crear archivo `.env`:**
   ```bash
   cp .env.example .env
   ```

2. **Editar `.env` con tus datos:**
   ```env
   # Base de datos
   DATABASE_URL="mysql://usuario:password@localhost:3306/plataforma_alia"
   
   # NextAuth
   NEXTAUTH_URL="https://tu-dominio.com"
   NEXTAUTH_SECRET="tu-secreto-super-seguro-cambiar"
   
   # Cifrado
   ENCRYPTION_KEY="clave-cifrado-32-caracteres-minimo"
   
   # Email (configurar según tu proveedor)
   EMAIL_FROM="noreply@tu-dominio.com"
   SMTP_HOST="tu-servidor-smtp"
   SMTP_USER="tu-usuario"
   SMTP_PASSWORD="tu-password"
   ```

### 4. Configurar Node.js en Plesk

1. **Ir a "Node.js" en Plesk**
2. **Configurar:**
   - Versión de Node.js: 18+ 
   - Modo de aplicación: Producción
   - Punto de entrada: `server.js`
   - Directorio raíz del documento: `/httpdocs`

3. **Variables de entorno en Plesk:**
   Agregar cada variable del archivo `.env` en la sección "Variables de entorno"

### 5. Instalar Dependencias

1. **En el terminal de Node.js de Plesk:**
   ```bash
   npm ci --production
   ```

2. **O usar el script de configuración:**
   ```bash
   chmod +x scripts/setup-plesk.sh
   ./scripts/setup-plesk.sh
   ```

### 6. Configurar Base de Datos

1. **Ejecutar migraciones:**
   ```bash
   npx prisma migrate deploy
   ```

2. **Crear datos iniciales:**
   ```bash
   npx tsx prisma/seed.ts
   ```

### 7. Construir la Aplicación

```bash
npm run build
```

### 8. Configurar Permisos

```bash
chmod 755 public/uploads
chmod 755 logs
chmod 755 tmp
```

### 9. Iniciar la Aplicación

1. **En Plesk, ir a Node.js y hacer clic en "Restart"**
2. **Verificar que funciona visitando:** `https://tu-dominio.com/api/health`

## 🔧 Configuración Adicional

### SSL/HTTPS
- Activar "Let's Encrypt" en Plesk
- Forzar redirección HTTPS

### Backup Automático
- Configurar backup diario de la base de datos
- Backup de archivos subidos en `/public/uploads`

### Monitoreo
- URL de health check: `/api/health`
- Logs de la aplicación en Plesk > Node.js > Logs

## 🔐 Configuración de Seguridad

### 1. Firewall
- Permitir solo puertos 80, 443, 22 (SSH)
- Bloquear acceso directo a la base de datos desde internet

### 2. Headers de Seguridad
Ya configurados en `next.config.js`:
- X-Content-Type-Options
- X-Frame-Options
- X-XSS-Protection
- Content-Security-Policy

### 3. Rate Limiting
- Configurado a nivel de aplicación
- Considerar Cloudflare para protección adicional

## 📧 Configuración de Email

### SMTP (Recomendado para Plesk)
```env
EMAIL_PROVIDER="smtp"
SMTP_HOST="tu-servidor-plesk.com"
SMTP_PORT="587"
SMTP_USER="noreply@tu-dominio.com"
SMTP_PASSWORD="tu-password-email"
```

### Amazon SES (Alternativa)
```env
EMAIL_PROVIDER="ses"
AWS_ACCESS_KEY_ID="tu-access-key"
AWS_SECRET_ACCESS_KEY="tu-secret-key"
AWS_REGION="us-east-1"
```

## 🔍 Troubleshooting

### Problemas Comunes

1. **Error de conexión a la base de datos:**
   - Verificar credenciales en `.env`
   - Comprobar que MariaDB está corriendo
   - Verificar charset UTF8MB4

2. **Error 500 al iniciar:**
   - Revisar logs en Plesk > Node.js > Logs
   - Verificar que todas las variables de entorno están configuradas
   - Comprobar permisos de archivos

3. **Error en uploads:**
   - Verificar permisos del directorio `public/uploads`
   - Comprobar espacio en disco

4. **Error en migraciones:**
   ```bash
   npx prisma migrate status
   npx prisma migrate resolve --applied [migration_name]
   ```

### Comandos Útiles

```bash
# Ver estado de migraciones
npx prisma migrate status

# Reset completo de base de datos (¡CUIDADO!)
npx prisma migrate reset

# Ver logs de la aplicación
tail -f logs/app.log

# Verificar salud de la aplicación
curl https://tu-dominio.com/api/health
```

## 📊 Monitoreo y Mantenimiento

### Health Checks
- Configurar monitoring en `/api/health`
- Respuesta 200 = todo OK
- Respuesta 503 = problemas

### Backup Regular
```bash
# Backup de base de datos
mysqldump -u usuario -p plataforma_alia > backup_$(date +%Y%m%d).sql

# Backup de uploads
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz public/uploads/
```

### Actualizaciones
```bash
# Hacer backup antes de actualizar
git pull origin main
npm ci --production
npx prisma migrate deploy
npm run build
# Reiniciar aplicación en Plesk
```

## 🎯 Post-Instalación

1. **Crear usuario administrador:**
   - Usar el usuario creado por el seed: `admin@plataforma-alia.com` / `admin123456`
   - O registrar uno nuevo y cambiar el rol en la base de datos

2. **Configurar fuentes de noticias:**
   - Las fuentes básicas se crean automáticamente
   - Agregar más fuentes según necesidad

3. **Personalizar contenido:**
   - Editar plantillas de email en la base de datos
   - Agregar más temas de quiz según curricula

4. **Testing completo:**
   - Registro de usuarios
   - Sistema de quiz
   - Subida de archivos
   - Envío de emails

## 📞 Soporte

Para problemas técnicos:
1. Revisar logs en Plesk
2. Verificar health check: `/api/health`
3. Comprobar configuración de variables de entorno
4. Contactar soporte si persisten los problemas

---

**¡Tu Plataforma Aliá está lista para ayudar a judíos ortodoxos en su camino hacia Israel!** 🇮🇱