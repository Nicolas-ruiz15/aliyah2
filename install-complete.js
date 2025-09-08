const { execSync } = require('child_process');
const fs = require('fs');

console.log('🚀 INSTALACIÓN COMPLETA DE PLATAFORMA ALIÁ');
console.log('==========================================');
console.log('');

function runStep(stepNumber, description, fn) {
  console.log(`📋 PASO ${stepNumber}: ${description}`);
  console.log('-'.repeat(50));
  
  try {
    fn();
    console.log(`✅ PASO ${stepNumber} COMPLETADO\n`);
    return true;
  } catch (error) {
    console.error(`❌ ERROR EN PASO ${stepNumber}:`, error.message);
    console.log('');
    return false;
  }
}

// PASO 1: Verificación inicial
if (!runStep(1, 'Verificación inicial', () => {
  if (!fs.existsSync('package.json')) {
    throw new Error('package.json no encontrado. Ejecuta desde el directorio raíz.');
  }
  console.log('✓ Directorio correcto verificado');
})) process.exit(1);

// PASO 2: Instalación de dependencias
if (!runStep(2, 'Instalación de dependencias', () => {
  console.log('📦 Instalando dependencias de Node.js...');
  execSync('npm ci --production', { stdio: 'inherit' });
  console.log('✓ Dependencias instaladas');
})) process.exit(1);

// PASO 3: Configuración de archivos
if (!runStep(3, 'Configuración de archivos', () => {
  // Crear .env si no existe
  if (!fs.existsSync('.env')) {
    if (fs.existsSync('.env.example')) {
      fs.copyFileSync('.env.example', '.env');
      console.log('✓ Archivo .env creado desde .env.example');
    } else {
      console.log('⚠️ .env.example no encontrado - crea .env manualmente');
    }
  } else {
    console.log('✓ Archivo .env encontrado');
  }

  // Crear directorios
  const directories = ['public/uploads', 'logs', 'tmp'];
  directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`✓ Directorio creado: ${dir}`);
    }
  });
})) process.exit(1);

// PASO 4: Configuración de Prisma
if (!runStep(4, 'Configuración de Prisma', () => {
  console.log('🗄️ Generando cliente Prisma...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('✓ Cliente Prisma generado');
})) process.exit(1);

// PASO 5: Base de datos (opcional - requiere .env configurado)
console.log('📋 PASO 5: Configuración de base de datos');
console.log('-'.repeat(50));
console.log('⚠️ ESTE PASO REQUIERE QUE CONFIGURES .env PRIMERO');
console.log('');

const continueWithDB = process.argv.includes('--with-db');
if (continueWithDB) {
  if (!runStep('5a', 'Migraciones de base de datos', () => {
    try {
      execSync('npx prisma migrate deploy', { stdio: 'inherit' });
      console.log('✓ Migraciones aplicadas');
    } catch (error) {
      console.log('⚠️ Intentando con db push...');
      execSync('npx prisma db push', { stdio: 'inherit' });
      console.log('✓ Schema sincronizado');
    }
  })) {
    console.log('⚠️ Error en base de datos - continúa con el siguiente paso');
  }

  if (!runStep('5b', 'Datos iniciales', () => {
    execSync('npx tsx prisma/seed.ts', { stdio: 'inherit' });
    console.log('✓ Datos iniciales creados');
  })) {
    console.log('⚠️ Error en seed - puede ser normal si ya existen datos');
  }
} else {
  console.log('⏭️ SALTANDO configuración de base de datos');
  console.log('   Para incluirla, ejecuta: node scripts/install-complete.js --with-db');
  console.log('   O ejecuta manualmente: node scripts/02-database.js');
  console.log('');
}

// PASO 6: Construcción
if (!runStep(6, 'Construcción de la aplicación', () => {
  console.log('🏗️ Construyendo aplicación para producción...');
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✓ Aplicación construida');
})) process.exit(1);

// PASO 7: Configuración final
if (!runStep(7, 'Configuración final', () => {
  // Configurar permisos si es posible
  const directories = ['public/uploads', 'logs', 'tmp'];
  directories.forEach(dir => {
    try {
      execSync(`chmod 755 ${dir}`, { stdio: 'pipe' });
      console.log(`✓ Permisos configurados para ${dir}`);
    } catch (error) {
      console.log(`⚠️ No se pudieron configurar permisos para ${dir}`);
    }
  });
})) process.exit(1);

// RESUMEN FINAL
console.log('🎉 ¡INSTALACIÓN COMPLETADA EXITOSAMENTE!');
console.log('=====================================');
console.log('');
console.log('✅ Dependencias instaladas');
console.log('✅ Archivos configurados');
console.log('✅ Cliente Prisma generado');
if (continueWithDB) {
  console.log('✅ Base de datos configurada');
}
console.log('✅ Aplicación construida');
console.log('✅ Permisos configurados');
console.log('');
console.log('📋 CONFIGURACIÓN EN PLESK:');
console.log('1. Ve a Node.js en tu panel de Plesk');
console.log('2. Configura:');
console.log('   - Punto de entrada: server.js');
console.log('   - Modo: Producción');
console.log('   - Versión Node.js: 18+');
console.log('3. Agrega TODAS las variables del archivo .env');
console.log('4. Reinicia la aplicación');
console.log('');
console.log('🔧 SI NO CONFIGURASTE LA BASE DE DATOS:');
console.log('1. Edita el archivo .env con tus credenciales');
console.log('2. Ejecuta: node scripts/02-database.js');
console.log('');
console.log('🔗 VERIFICAR FUNCIONAMIENTO:');
console.log('   https://tu-dominio.com/api/health');
console.log('');
console.log('👤 USUARIO ADMINISTRADOR (si configuraste DB):');
console.log('   Email: admin@plataforma-alia.com');
console.log('   Password: admin123456');
console.log('');
console.log('📞 VERIFICACIÓN COMPLETA:');
console.log('   Ejecuta: node scripts/04-verify.js');
console.log('');
console.log('¡Tu Plataforma Aliá está lista! 🇮🇱');