import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { prisma } from '../../../lib/prisma';
import { authOptions } from '../../../lib/auth';

const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const category = formData.get('category') as string || 'DOCUMENT';

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó archivo' },
        { status: 400 }
      );
    }

    // Validar tamaño del archivo
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `El archivo excede el tamaño máximo de ${MAX_FILE_SIZE / (1024 * 1024)}MB` },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipo de archivo no permitido' },
        { status: 400 }
      );
    }

    // Crear directorio de uploads si no existe
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    // Crear subdirectorio por usuario
    const userDir = join(UPLOAD_DIR, session.user.id);
    if (!existsSync(userDir)) {
      await mkdir(userDir, { recursive: true });
    }

    // Generar nombre único para el archivo
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}-${Math.random().toString(36).substring(7)}.${fileExtension}`;
    const filePath = join(userDir, fileName);

    // Convertir el archivo a ArrayBuffer y luego a Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Guardar archivo en el sistema de archivos
    await writeFile(filePath, buffer);

    // URL pública del archivo
    const publicUrl = `/uploads/${session.user.id}/${fileName}`;

    // Guardar información del archivo en la base de datos
    const uploadedFile = await prisma.uploadedFile.create({
      data: {
        userId: session.user.id,
        filename: fileName,
        originalName: file.name,
        mimetype: file.type,
        size: file.size,
        path: filePath,
        url: publicUrl,
        category: category as any,
        isVerified: false
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: uploadedFile.id,
        filename: uploadedFile.filename,
        originalName: uploadedFile.originalName,
        url: uploadedFile.url,
        size: uploadedFile.size,
        category: uploadedFile.category
      }
    });

  } catch (error) {
    console.error('Error subiendo archivo:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// GET - Obtener archivos del usuario
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    const where: any = {
      userId: session.user.id
    };

    if (category) {
      where.category = category;
    }

    const files = await prisma.uploadedFile.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        filename: true,
        originalName: true,
        mimetype: true,
        size: true,
        url: true,
        category: true,
        isVerified: true,
        verifiedBy: true,
        verifiedAt: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      success: true,
      data: files
    });

  } catch (error) {
    console.error('Error obteniendo archivos:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar archivo
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('id');

    if (!fileId) {
      return NextResponse.json(
        { error: 'ID de archivo requerido' },
        { status: 400 }
      );
    }

    // Verificar que el archivo pertenece al usuario
    const file = await prisma.uploadedFile.findFirst({
      where: {
        id: fileId,
        userId: session.user.id
      }
    });

    if (!file) {
      return NextResponse.json(
        { error: 'Archivo no encontrado' },
        { status: 404 }
      );
    }

    // Eliminar archivo del sistema de archivos
    try {
      const fs = await import('fs/promises');
      await fs.unlink(file.path);
    } catch (fsError) {
      console.warn('No se pudo eliminar el archivo físico:', fsError);
    }

    // Eliminar registro de la base de datos
    await prisma.uploadedFile.delete({
      where: { id: fileId }
    });

    return NextResponse.json({
      success: true,
      message: 'Archivo eliminado correctamente'
    });

  } catch (error) {
    console.error('Error eliminando archivo:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}