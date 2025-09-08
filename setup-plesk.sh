#!/bin/bash

# Script de configuración para Plesk
echo "🚀 Configurando Plataforma Aliá para Plesk..."

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: Ejecuta este script desde el directorio raíz del proyecto"
    exit 1
fi

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm ci --production

# Generar cliente Prisma
echo "🗄️ Generando cliente Prisma..."
npx prisma generate

# Crear directorios necesarios
echo "📁 Creando directorios..."
mkdir -p public/uploads
mkdir -p logs
mkdir -p tmp

# Configurar permisos
echo "🔐 Configurando permisos..."
chmod 755 public/uploads
chmod 755 logs
chmod 755 tmp

# Verificar variables de entorno
echo "🔍 Verificando configuración..."
if [ ! -f ".env" ]; then
    echo "⚠️  Archivo .env no encontrado. Copiando desde .env.example..."
    cp .env.example .env
    echo "✅ Edita el archivo .env con tus configuraciones"
fi

# Ejecutar migraciones (solo si la DB está disponible)
echo "📊 Ejecutando migraciones de base de datos..."
if npx prisma migrate deploy; then
    echo "✅ Migraciones aplicadas correctamente"
    
    # Ejecutar seed si es la primera vez
    echo "🌱 Ejecutando seed inicial..."
    if npx tsx prisma/seed.ts; then
        echo "✅ Datos iniciales creados"
    else
        echo "⚠️  Error en seed (puede ser normal si ya existen datos)"
    fi
else
    echo "❌ Error en migraciones. Verifica la configuración de base de datos."
fi

# Construir aplicación para producción
echo "🏗️  Construyendo aplicación..."
npm run build

echo "✅ Configuración completada!"
echo ""
echo "📋 Próximos pasos en Plesk:"
echo "1. Configura las variables de entorno en el panel de Plesk"
echo "2. Asegúrate de que el punto de entrada sea 'server.js'"
echo "3. Reinicia la aplicación Node.js"
echo ""
echo "🔗 URLs importantes:"
echo "- Aplicación: https://tu-dominio.com"
echo "- Admin: https://tu-dominio.com/admin"
echo "- API Health: https://tu-dominio.com/api/health"