import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../lib/encryption';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de base de datos...');

  // Crear fuentes de noticias
  console.log('📰 Creando fuentes de noticias...');
  const newsSources = await Promise.all([
    prisma.newsSource.upsert({
      where: { name: 'Times of Israel' },
      update: {},
      create: {
        name: 'Times of Israel',
        nameHebrew: 'טיימס אוף ישראל',
        url: 'https://www.timesofisrael.com',
        rssUrl: 'https://www.timesofisrael.com/feed/',
        type: 'RSS',
        isActive: true,
      },
    }),
    prisma.newsSource.upsert({
      where: { name: 'Jerusalem Post' },
      update: {},
      create: {
        name: 'Jerusalem Post',
        nameHebrew: 'ג\'רוזלם פוסט',
        url: 'https://www.jpost.com',
        rssUrl: 'https://www.jpost.com/rss/rssfeedsarticles.aspx',
        type: 'RSS',
        isActive: true,
      },
    }),
    prisma.newsSource.upsert({
      where: { name: 'Israel National News' },
      update: {},
      create: {
        name: 'Israel National News',
        nameHebrew: 'ערוץ 7',
        url: 'https://www.israelnationalnews.com',
        rssUrl: 'https://www.israelnationalnews.com/News.aspx/rss',
        type: 'RSS',
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Creadas ${newsSources.length} fuentes de noticias`);

  // Crear temas de quiz de halajá
  console.log('📚 Creando temas de educación halájica...');
  
  const topic1 = await prisma.quizTopic.upsert({
    where: { title: 'Introducción a la Halajá' },
    update: {},
    create: {
      title: 'Introducción a la Halajá',
      titleHebrew: 'מבוא להלכה',
      description: 'Conceptos fundamentales de la ley judía y su aplicación en la vida diaria. Aprende los principios básicos que guían la observancia judía.',
      level: 1,
      orderIndex: 1,
      requiredScore: 80,
      isActive: true,
    },
  });

  const topic2 = await prisma.quizTopic.upsert({
    where: { title: 'Kashrut Básico' },
    update: {},
    create: {
      title: 'Kashrut Básico',
      titleHebrew: 'כשרות בסיסית',
      description: 'Leyes dietéticas judías fundamentales: separación de carne y leche, animales permitidos y prohibidos, y supervisión rabínica.',
      level: 1,
      orderIndex: 2,
      requiredScore: 80,
      isActive: true,
    },
  });

  const topic3 = await prisma.quizTopic.upsert({
    where: { title: 'Shabat - Preparación' },
    update: {},
    create: {
      title: 'Shabat - Preparación',
      titleHebrew: 'שבת - הכנות',
      description: 'Preparativos para el Shabat: encendido de velas, jalá, vino, y preparación de la mesa festiva según la halajá.',
      level: 2,
      orderIndex: 3,
      requiredScore: 85,
      isActive: true,
    },
  });

  // Crear preguntas para el tema de Kashrut
  console.log('❓ Creando preguntas de ejemplo...');
  
  const question1 = await prisma.question.create({
    data: {
      topicId: topic2.id,
      questionText: '¿Cuál es el tiempo mínimo que se debe esperar entre comer carne y productos lácteos según la halajá ashkenazí?',
      explanation: 'Según la tradición ashkenazí, se debe esperar 6 horas entre comer carne y lácteos para permitir la digestión completa y evitar mezclar sabores.',
      difficulty: 2,
      orderIndex: 1,
      isActive: true,
    },
  });

  await Promise.all([
    prisma.answer.create({
      data: {
        questionId: question1.id,
        answerText: '1 hora',
        isCorrect: false,
        orderIndex: 1,
        explanation: 'Una hora es insuficiente según la halajá ashkenazí.',
      },
    }),
    prisma.answer.create({
      data: {
        questionId: question1.id,
        answerText: '3 horas',
        isCorrect: false,
        orderIndex: 2,
        explanation: 'Tres horas es la práctica sefardí, no ashkenazí.',
      },
    }),
    prisma.answer.create({
      data: {
        questionId: question1.id,
        answerText: '6 horas',
        isCorrect: true,
        orderIndex: 3,
        explanation: 'Correcto. La tradición ashkenazí requiere 6 horas de espera.',
      },
    }),
  ]);

  const question2 = await prisma.question.create({
    data: {
      topicId: topic2.id,
      questionText: '¿Qué significa que un alimento sea "Parve"?',
      explanation: 'Parve se refiere a alimentos que no son ni cárnicos ni lácteos, como frutas, verduras, huevos y pescado, y pueden comerse con cualquier comida.',
      difficulty: 1,
      orderIndex: 2,
      isActive: true,
    },
  });

  await Promise.all([
    prisma.answer.create({
      data: {
        questionId: question2.id,
        answerText: 'Es un alimento prohibido',
        isCorrect: false,
        orderIndex: 1,
        explanation: 'Incorrecto. Parve no significa prohibido.',
      },
    }),
    prisma.answer.create({
      data: {
        questionId: question2.id,
        answerText: 'Es neutro, ni cárnico ni lácteo',
        isCorrect: true,
        orderIndex: 2,
        explanation: 'Correcto. Parve significa neutro y puede comerse con cualquier comida.',
      },
    }),
    prisma.answer.create({
      data: {
        questionId: question2.id,
        answerText: 'Es un alimento lácteo',
        isCorrect: false,
        orderIndex: 3,
        explanation: 'Incorrecto. Los alimentos lácteos se llaman "milchig".',
      },
    }),
  ]);

  // Crear plantillas de email
  console.log('📧 Creando plantillas de email...');
  
  await Promise.all([
    prisma.emailTemplate.upsert({
      where: { name: 'welcome' },
      update: {},
      create: {
        name: 'welcome',
        subject: 'Bienvenido a Plataforma Aliá | ברוך הבא',
        content: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #0033CC 0%, #0038B8 100%); padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">ברוך הבא</h1>
              <h2 style="color: #FFD700; margin: 5px 0;">Bienvenido a Plataforma Aliá</h2>
            </div>
            <div style="padding: 30px 20px;">
              <p>Shalom {{userName}},</p>
              <p>¡Baruj Hashem! Te damos la bienvenida a nuestra plataforma de Aliá.</p>
              <p>Tu camino hacia Eretz Israel comienza aquí.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="{{dashboardUrl}}" style="background: #0033CC; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px;">
                  Acceder a mi Dashboard
                </a>
              </div>
              <p style="text-align: center; color: #666;">עם ישראל חי</p>
            </div>
          </div>
        `,
        type: 'WELCOME',
        language: 'es',
        isActive: true,
      },
    }),
    prisma.emailTemplate.upsert({
      where: { name: 'verification' },
      update: {},
      create: {
        name: 'verification',
        subject: 'Verifica tu email | אימות אימייל',
        content: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2>Verifica tu dirección de email</h2>
            <p>Haz clic en el enlace para verificar tu cuenta:</p>
            <a href="{{verificationUrl}}" style="background: #0033CC; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
              Verificar Email
            </a>
            <p style="margin-top: 20px; color: #666;">Este enlace expira en 24 horas.</p>
          </div>
        `,
        type: 'VERIFICATION',
        language: 'es',
        isActive: true,
      },
    }),
  ]);

  // Crear usuario administrador demo
  console.log('👤 Creando usuario administrador demo...');
  
  const adminPassword = await hashPassword('admin123456');
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@plataforma-alia.com' },
    update: {},
    create: {
      email: 'admin@plataforma-alia.com',
      password: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await prisma.userProfile.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      firstNameEncrypted: 'Administrator', // En producción esto estaría cifrado
      lastNameEncrypted: 'Plataforma',
      jewishStatus: 'BORN_JEWISH',
      familyStatus: 'MARRIED',
      hebrewLevel: 10,
      halajaKnowledge: 10,
    },
  });

  console.log('✅ Seed completado exitosamente!');
  
  console.log('\n📊 Resumen:');
  console.log(`- Fuentes de noticias: ${newsSources.length}`);
  console.log(`- Temas de quiz: 3`);
  console.log(`- Preguntas: 2`);
  console.log(`- Respuestas: 6`);
  console.log(`- Plantillas de email: 2`);
  console.log(`- Usuario admin: admin@plataforma-alia.com (password: admin123456)`);
  
  console.log('\n🚀 Puedes comenzar a usar la aplicación!');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });