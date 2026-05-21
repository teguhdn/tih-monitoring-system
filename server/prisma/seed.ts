import { prisma } from '../prisma.ts';
import bcrypt from 'bcryptjs';

async function main() {
  // Create Users
  const passwordHash = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: passwordHash,
      role: 'admin',
    },
  });

  const pengelola = await prisma.user.upsert({
    where: { username: 'pengelola' },
    update: {},
    create: {
      username: 'pengelola',
      password: passwordHash,
      role: 'pengelola',
    },
  });

  const pimpinan = await prisma.user.upsert({
    where: { username: 'pimpinan' },
    update: {},
    create: {
      username: 'pimpinan',
      password: passwordHash,
      role: 'pimpinan',
    },
  });

  console.log('Users seeded');

  // Create Programs
  const prog1 = await prisma.program.create({
    data: {
      nama_program: 'Talent Development 2024',
      jenis_program: 'regular',
      tahun: 2024,
      pic: 'Budi Santoso',
      status: 'active',
    },
  });

  const prog2 = await prisma.program.create({
    data: {
      nama_program: 'Innovation Boot Camp',
      jenis_program: 'case',
      tahun: 2024,
      pic: 'Siti Aminah',
      status: 'active',
    },
  });

  console.log('Programs seeded');

  // Create Kegiatan
  await prisma.kegiatan.create({
    data: {
      program_id: prog1.id,
      nama_kegiatan: 'Workshop Leadership',
      metode_kegiatan: 'offline',
      nama_mitra: 'Universitas Indonesia',
      lokasi_kegiatan: 'Gedung Rektorat Lt. 2',
      pic: 'Agus Subagyo',
      jam_mulai: '08:00',
      jam_selesai: '16:00',
      target_peserta_offline: 50,
      realisasi_peserta_offline: 45,
      total_target_peserta: 50,
      total_realisasi_peserta: 45,
      tanggal_mulai: new Date('2024-03-01'),
      tanggal_selesai: new Date('2024-03-05'),
      progres: 100,
      status: 'done',
      output_kegiatan: 'Sertifikat dan laporan evaluasi',
    },
  });

  await prisma.kegiatan.create({
    data: {
      program_id: prog1.id,
      nama_kegiatan: 'Mentoring Phase 1',
      metode_kegiatan: 'online',
      link_kegiatan: 'https://zoom.us/j/123456789',
      pic: 'Dewi Lestari',
      jam_mulai: '19:00',
      jam_selesai: '21:00',
      target_peserta_online: 50,
      realisasi_peserta_online: 50,
      total_target_peserta: 50,
      total_realisasi_peserta: 50,
      tanggal_mulai: new Date('2024-04-10'),
      tanggal_selesai: new Date('2024-05-10'),
      progres: 60,
      status: 'on_progress',
    },
  });

  await prisma.kegiatan.create({
    data: {
      program_id: prog2.id,
      nama_kegiatan: 'Ideation Phase',
      metode_kegiatan: 'hybrid',
      lokasi_kegiatan: 'TIH Hub Center',
      link_kegiatan: 'https://meet.google.com/abc-defg-hij',
      pic: 'Ferry Salim',
      jam_mulai: '09:00',
      jam_selesai: '12:00',
      target_peserta_online: 50,
      realisasi_peserta_online: 0,
      target_peserta_offline: 50,
      realisasi_peserta_offline: 0,
      total_target_peserta: 100,
      total_realisasi_peserta: 0,
      tanggal_mulai: new Date('2024-06-01'),
      tanggal_selesai: new Date('2024-06-15'),
      progres: 0,
      status: 'draft',
    },
  });

  // Events for 2026 (current month in simulation)
  await prisma.kegiatan.create({
    data: {
      program_id: prog1.id,
      nama_kegiatan: 'Monev Triwulan 2 (Current)',
      metode_kegiatan: 'online',
      link_kegiatan: 'https://zoom.us/j/monev-tih',
      pic: 'Agus Subagyo',
      jam_mulai: '10:00',
      jam_selesai: '12:00',
      target_peserta_online: 30,
      realisasi_peserta_online: 0,
      target_peserta_offline: 0,
      realisasi_peserta_offline: 0,
      total_target_peserta: 30,
      total_realisasi_peserta: 0,
      tanggal_mulai: new Date('2026-05-18'),
      tanggal_selesai: new Date('2026-05-18'),
      progres: 10,
      status: 'on_progress'
    }
  });

  await prisma.kegiatan.create({
    data: {
      program_id: prog2.id,
      nama_kegiatan: 'Demo Day Regional (Current)',
      metode_kegiatan: 'offline',
      lokasi_kegiatan: 'Auditorium TIH',
      pic: 'Dewi Lestari',
      jam_mulai: '13:00',
      jam_selesai: '17:00',
      target_peserta_online: 0,
      realisasi_peserta_online: 0,
      target_peserta_offline: 100,
      realisasi_peserta_offline: 0,
      total_target_peserta: 100,
      total_realisasi_peserta: 0,
      tanggal_mulai: new Date('2026-05-20'),
      tanggal_selesai: new Date('2026-05-20'),
      progres: 0,
      status: 'draft'
    }
  });

  await prisma.kegiatan.create({
    data: {
      program_id: prog2.id,
      nama_kegiatan: 'Technical Meeting (May 21)',
      metode_kegiatan: 'hybrid',
      lokasi_kegiatan: 'Meeting Room A',
      link_kegiatan: 'https://zoom.us/j/tech-meeting',
      pic: 'Ferry Salim',
      jam_mulai: '09:30',
      jam_selesai: '11:00',
      target_peserta_online: 20,
      realisasi_peserta_online: 0,
      target_peserta_offline: 10,
      realisasi_peserta_offline: 0,
      total_target_peserta: 30,
      total_realisasi_peserta: 0,
      tanggal_mulai: new Date('2026-05-21'),
      tanggal_selesai: new Date('2026-05-21'),
      progres: 0,
      status: 'delayed'
    }
  });

  console.log('Kegiatan seeded');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
